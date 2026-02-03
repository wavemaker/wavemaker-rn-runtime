/**
 * Global Error Handler Service for WaveMaker Runtime
 *
 * This service provides comprehensive error handling for React Native applications:
 * 1. JavaScript Error Handling: Uses ErrorUtils.setGlobalHandler for sync errors
 * 2. Promise Rejection Tracking: Multi-engine approach for unhandled promise rejections
 *    - Web: Uses browser's 'unhandledrejection' event
 *    - Hermes: Uses HermesInternal.enablePromiseRejectionTracker
 *    - JSC: Uses React Native's 'promise/setimmediate/rejection-tracking' module
 *
 * Key Features:
 * - Catches ALL API call failures (fetch, axios, any HTTP library)
 * - Handles async function errors and manual Promise.reject calls
 * - Automatic engine detection and optimal method selection
 * - Production-ready with proper cleanup mechanisms
 * - Configurable suppression of React Native's default error screens
 *
 * Research Background:
 * This implementation was developed after extensive research into React Native's
 * error handling mechanisms across different JavaScript engines. It addresses
 * the common problem where API call failures and async errors are not caught
 * by standard error boundaries, providing a unified solution for all error types.
 */

import { Platform } from 'react-native';
import { isWebPreviewMode } from './utils';
import {
  setupAdvancedPromiseRejectionTracking,
  AdvancedPromiseRejectionTracker,
} from './advanced-promise-rejection-tracker';

export interface GlobalErrorState {
  error: Error;
  errorInfo: string;
  errorType: 'javascript';
  isFatal?: boolean;
}

export type GlobalErrorCallback = (
  error: Error,
  isFatal: boolean,
  errorInfo: string
) => void;

let globalJsErrorHandler: ((error: any, isFatal?: boolean) => void) | null = null;
let promiseRejectionTracker: AdvancedPromiseRejectionTracker | null = null;

/**
 * Extracts meaningful error message from various error formats
 * Handles WaveMaker API errors, Axios errors, Error instances, and objects
 * @param error The error object/value to extract message from
 * @returns Extracted error message string
 */
const extractErrorMessage = (error: any): string => {
  if (typeof error === 'string') return error;
  
  if (error instanceof Error) return error.message;
  
  if (!error || typeof error !== 'object') return String(error);
  
  // WaveMaker API error format: details.data.errors.error[0]
  if (error.details?.data?.errors?.error && Array.isArray(error.details.data.errors.error)) {
    const firstError = error.details.data.errors.error[0];
    if (firstError && firstError.message) {
      let message = firstError.message;
      
      // Interpolate parameters {0}, {1}, etc.
      if (firstError.parameters && Array.isArray(firstError.parameters)) {
        firstError.parameters.forEach((param: any, index: number) => {
          message = message.replace(`{${index}}`, String(param));
        });
      }
      
      return message;
    }
  }
  
  // Wrapped format: { error: "message" }
  if (error.error && typeof error.error === 'string') {
    return error.error;
  }
  
  // Standard format: { message: "..." }
  if (error.message) {
    return error.message;
  }
  
  // Nested details message
  if (error.details?.message) {
    return error.details.message;
  }
  
  // Last resort - stringify the object
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
};

/**
 * Sets up global JavaScript error handling for sync JS errors and unhandled promise rejections
 * Note: Render errors are handled separately by React ErrorBoundary
 * @param onError Callback function to handle errors
 * @param suppressDefaultErrorScreen Whether to suppress React Native's default error screen
 * @param enableSyncErrors Whether to enable synchronous JavaScript error handling
 * @param enableAsyncErrors Whether to enable asynchronous error handling (promise rejections)
 * @returns Cleanup function to remove the error handlers
 */
export const setupGlobalJsErrorHandler = (
  onError: GlobalErrorCallback,
  suppressDefaultErrorScreen: boolean = false,
  enableSyncErrors: boolean = true,
  enableAsyncErrors: boolean = true
): (() => void) => {
  let originalHandler: any = null;
  const ErrorUtilsRef = (globalThis as any)?.ErrorUtils;
  
  // Only setup synchronous JavaScript error handler if enabled
  if (ErrorUtilsRef && enableSyncErrors) {
    // Store the original error handler to restore it later
    originalHandler = ErrorUtilsRef?.getGlobalHandler?.();

    // Setup synchronous JavaScript error handler
    globalJsErrorHandler = (error: any, isFatal: boolean = false) => {
      const errorInfo = __DEV__
        ? `${error.stack || error.toString()}`
        : 'An unexpected error occurred';

      // Call our custom error handler
      onError(error, isFatal, errorInfo);

      // Call the original handler for development/debugging if not suppressed
      // This controls whether React Native's default red error screen is shown
      if (originalHandler && __DEV__ && !suppressDefaultErrorScreen) {
        originalHandler(error, isFatal);
      }
    };

    // Set our custom global JS error handler
    ErrorUtilsRef?.setGlobalHandler?.(globalJsErrorHandler);
  }

  // Setup Advanced Promise Rejection Tracking only if async errors are enabled
  // This automatically detects the best method for the current JavaScript engine:
  // - Web: Uses unhandledrejection event for complete coverage
  // - Hermes: Uses HermesInternal.enablePromiseRejectionTracker for native tracking
  // - JSC: Uses promise/setimmediate/rejection-tracking module for comprehensive handling
  if (enableAsyncErrors) {
    promiseRejectionTracker = setupAdvancedPromiseRejectionTracking(
      (error: any) => {
        // Skip if this is a service error that was already handled by onServiceError
        // Check multiple locations as error might be wrapped
        const isServiceErrorHandled = 
          (error?.__wmServiceError && error?.__wmServiceErrorHandled) ||
          (error?.config?.__wmServiceError && error?.config?.__wmServiceErrorHandled) ||
          (error?.details?.config?.__wmServiceError && error?.details?.config?.__wmServiceErrorHandled);
        
        if (isServiceErrorHandled) {
          if (__DEV__) {
            console.log('[ErrorHandler] Skipping service error, already handled by onServiceError');
          }
          return;
        }
        const promiseError = error instanceof Error ? error : new Error(extractErrorMessage(error));

        // Preserve original error for debugging
        if (!(error instanceof Error)) {
          (promiseError as any).originalError = error;
        }
        
        const errorInfo = __DEV__
          ? `Promise rejection: ${promiseError.stack || promiseError.toString()}`
          : 'An unexpected error occurred';

        // Call our custom error handler with promise-specific info
        // This ensures API call failures and async errors trigger the same error flow
        onError(promiseError, false, errorInfo);
      }
    );
  }

  return () => {
    // Cleanup function - restores original error handling mechanisms
    if (enableSyncErrors && ErrorUtilsRef) {
      ErrorUtilsRef?.setGlobalHandler?.(originalHandler);
    }

    // Cleanup advanced promise rejection tracking
    if (enableAsyncErrors && promiseRejectionTracker) {
      promiseRejectionTracker.cleanup();
      promiseRejectionTracker = null;
    }

    globalJsErrorHandler = null;
  };
};

/**
 * Get current error handling configuration and capabilities
 * Useful for debugging and monitoring the error handling setup
 */
export const getErrorHandlingInfo = () => {
  return {
    platform: Platform.OS,
    isWebPreview: isWebPreviewMode(),
    hasPromiseTracking: promiseRejectionTracker !== null,
    hasJavaScriptHandler: globalJsErrorHandler !== null,
  };
};
