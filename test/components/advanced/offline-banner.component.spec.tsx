import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import WmOfflineBanner from '@wavemaker/app-rn-runtime/components/advanced/offline-banner/offline-banner.component';
import WmOfflineBannerProps from '@wavemaker/app-rn-runtime/components/advanced/offline-banner/offline-banner.props';
import injector from '@wavemaker/app-rn-runtime/core/injector';

// Mock SafeAreaInsetsContext
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaInsetsContext: {
    Consumer: ({ children }: any) =>
      children({ top: 10, bottom: 10, left: 0, right: 0 }),
  },
}));

const defaultAppConfig = {
  appLocale: {
    messages: {
      LABEL_OFFLINE_TITLE: 'No Internet connection',
      MESSAGE_OFFLINE_DESCRIPTION:
        'You appear to be offline. Please check your internet connection.',
      LABEL_OFFLINE_RETRY: 'Try Again',
    },
  },
  preferences: {
    offlineImage: 'https://example.com/offline.png',
    offlineTitle: 'No Connection',
    offlineMessage: 'Check your internet connection',
    offlineRetry: 'Retry',
  },
};

const defaultProps: WmOfflineBannerProps = {
  onRetry: jest.fn(),
};

describe('Offline Banner component tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (injector.get as jest.Mock).mockImplementation((key: string) => {
      if (key === 'APP_CONFIG') {
        return defaultAppConfig;
      }
      return undefined;
    });
  });

  const renderComponent = (props = {}) =>
    render(<WmOfflineBanner {...defaultProps} {...props} />);

  it('should render correctly with default props', () => {
    const tree = renderComponent();
    expect(tree).toMatchSnapshot();
  });

  it('should render with default messages when locale is not available', () => {
    (injector.get as jest.Mock).mockImplementation((key: string) => {
      if (key === 'APP_CONFIG') {
        return {
          appLocale: { messages: {} },
          preferences: {},
        };
      }
      return undefined;
    });

    const { getByText } = renderComponent();
    expect(getByText('No Internet connection')).toBeTruthy();
    expect(
      getByText(
        'You appear to be offline. Please check your internet connection.'
      )
    ).toBeTruthy();
    expect(getByText('Try Again')).toBeTruthy();
  });

  it('should render with custom messages from appLocale', () => {
    (injector.get as jest.Mock).mockImplementation((key: string) => {
      if (key === 'APP_CONFIG') {
        return {
          appLocale: {
            messages: {
              LABEL_OFFLINE_TITLE: 'Custom Offline Title',
              MESSAGE_OFFLINE_DESCRIPTION: 'Custom offline description',
              LABEL_OFFLINE_RETRY: 'Custom Retry',
            },
          },
          preferences: {},
        };
      }
      return undefined;
    });

    const { getByText } = renderComponent();
    expect(getByText('Custom Offline Title')).toBeTruthy();
    expect(getByText('Custom offline description')).toBeTruthy();
    expect(getByText('Custom Retry')).toBeTruthy();
  });

  it('should render with custom messages from preferences', () => {
    (injector.get as jest.Mock).mockImplementation((key: string) => {
      if (key === 'APP_CONFIG') {
        return {
          appLocale: { messages: {} },
          preferences: {
            offlineTitle: 'Preference Offline Title',
            offlineMessage: 'Preference offline message',
            offlineRetry: 'Preference Retry',
          },
        };
      }
      return undefined;
    });

    const { getByText } = renderComponent();
    expect(getByText('Preference Offline Title')).toBeTruthy();
    expect(getByText('Preference offline message')).toBeTruthy();
    expect(getByText('Preference Retry')).toBeTruthy();
  });

  it('should prioritize appLocale messages over preferences', () => {
    (injector.get as jest.Mock).mockImplementation((key: string) => {
      if (key === 'APP_CONFIG') {
        return {
          appLocale: {
            messages: {
              LABEL_OFFLINE_TITLE: 'Locale Title',
            },
          },
          preferences: {
            offlineTitle: 'Preference Title',
          },
        };
      }
      return undefined;
    });

    const { getByText, queryByText } = renderComponent();
    expect(getByText('Locale Title')).toBeTruthy();
    expect(queryByText('Preference Title')).toBeNull();
  });

  it('should trigger onRetry callback when retry button is pressed', async () => {
    const onRetryMock = jest.fn();
    const { getByText } = renderComponent({ onRetry: onRetryMock });

    const retryButton = getByText('Try Again');
    fireEvent.press(retryButton);

    await waitFor(() => {
      expect(onRetryMock).toHaveBeenCalledTimes(1);
    });
  });

  it('should render with custom offlineImage from preferences', () => {
    const customImage = 'https://custom.com/image.png';
    (injector.get as jest.Mock).mockImplementation((key: string) => {
      if (key === 'APP_CONFIG') {
        return {
          appLocale: { messages: {} },
          preferences: {
            offlineImage: customImage,
          },
        };
      }
      return undefined;
    });

    const { getByTestId } = renderComponent();
    const picture = getByTestId('offline_picture');
    expect(picture).toBeTruthy();
  });

  it('should apply SafeAreaInsets correctly', () => {
    const { getByTestId } = renderComponent();
    // The root view should have padding applied from SafeAreaInsets
    const rootView = getByTestId('offline_picture').parent?.parent?.parent
      ?.parent;
    expect(rootView).toBeTruthy();
  });

  it('should have accessibility props on main container', () => {
    const { getByLabelText } = renderComponent();
    expect(getByLabelText('You are currently offline')).toBeTruthy();
  });

  it('should apply classnames correctly', () => {
    const tree = renderComponent();
    expect(tree).toMatchSnapshot();
    // Verify that classnames are applied to child components
    expect(tree.getByTestId('offline_picture')).toBeTruthy();
  });

  it('should handle missing appConfig gracefully', () => {
    (injector.get as jest.Mock).mockImplementation((key: string) => {
      return undefined;
    });

    const { getByText } = renderComponent();
    // Should still render with defaults
    expect(getByText('No Internet connection')).toBeTruthy();
  });

  


});

