import { ServiceVariableInterceptor } from "./service-variable-interceptor";
import { ServiceVariableContext } from "./intercept-context.impl";
import { Interceptor, interceptorManager, CacheInterceptor, SessionStorageService } from "@wavemaker/variables/src/interceptor";
import { PersistentStorageService } from "./persistent.storage";

const addedInterceptors = new Map<string, boolean>();

let sessionCleanupStarted = false;
let persistentCleanupStarted = false;
let persistentStorageInitialized = false;

const DEFAULT_CLEANUP_INTERVAL = 30 * 60 * 1000;

export const ensureCacheCleanup = async (cacheType: 'session' | 'persistent', cleanupInterval: number = DEFAULT_CLEANUP_INTERVAL) => {
    if (cacheType === 'session' && !sessionCleanupStarted) {
        SessionStorageService.scheduleTTLCleanup(cleanupInterval || DEFAULT_CLEANUP_INTERVAL);
        sessionCleanupStarted = true;
    } else if (cacheType === 'persistent' && !persistentCleanupStarted) {
        if (!persistentStorageInitialized) {
            await PersistentStorageService.init();
            persistentStorageInitialized = true;
        }
        PersistentStorageService.scheduleTTLCleanup(cleanupInterval || DEFAULT_CLEANUP_INTERVAL);
        persistentCleanupStarted = true;
    }
};

export const stopAllCacheCleanup = () => {
    if (sessionCleanupStarted) {
        SessionStorageService.stopCleanup();
        sessionCleanupStarted = false;
    }
    if (persistentCleanupStarted) {
        PersistentStorageService.stopCleanup();
        persistentCleanupStarted = false;
    }
};


export const addServiceVariableInterceptor = ({
    url,
    method,
    match,
    intercept,
    cache
}: {
    url: string;
    method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "OPTIONS" | "HEAD";
    match?: (context: ServiceVariableContext) => boolean;
    intercept?: (context: ServiceVariableContext) => Promise<any>;
    cache?: {
        type?: 'session' | 'persistent';
        timeout?: number;
        passThrough?: boolean;
    };
}) => {
    addedInterceptors.set(url, true);
    cache = Object.assign({}, {
        type: 'session',
        timeout: 5 * 60 * 1000,
        passThrough: false
    }, cache);
    
    // Ensure TTL cleanup is started for this cache type when no app leve cache cleanup is configured
    ensureCacheCleanup(cache.type as 'session' | 'persistent', cache.timeout || DEFAULT_CLEANUP_INTERVAL);
    
    let interceptor: Interceptor<any> = new ServiceVariableInterceptor({
        url,
        method,
        match,
        intercept
    });
    if (cache) {
        interceptor = new CacheInterceptor(interceptor as any, 
            cache.type,
            cache.timeout,
            cache.passThrough);
    }
    interceptorManager.add(interceptor);
    return interceptor;
};


export const addPassThroughInterceptor = ({
    url,
    cache
}: {
    url: string,
    cache: {
        timeout: number;
        type?: 'session' | 'persistent';
        passThrough?: boolean;
    }
}) => {
    if (addedInterceptors.get(url)) {
        return;
    }
    addedInterceptors.set(url, true);
    addServiceVariableInterceptor({
        url: url,
        cache: {
            timeout: cache.timeout,
            type: cache.type || 'session',
            passThrough: cache.passThrough !== false // Default to true for pass-through
        }
    });
};