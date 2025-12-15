# 🚀 API Cache & Offline Support
## WaveMaker React Native Runtime

---

# 📋 Agenda

1. **Feature Overview**
2. **Architecture & Components**
3. **App Level Configuration**
4. **Service/Page Level Configuration**
5. **How It Works - Flow Diagrams**
6. **Storage Types & LRU Eviction**
7. **Configuration Options**
8. **Demo Scenarios**
9. **Best Practices**

---

# 🎯 Feature Overview

## What is API Cache & Offline Support?

A client-side caching mechanism that:

- ✅ **Caches API responses** for faster subsequent loads
- ✅ **Enables offline access** to previously fetched data
- ✅ **Reduces network calls** improving performance
- ✅ **Provides instant UI response** with pass-through mode
- ✅ **Configurable at App & Service level**

---

# 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        WaveMaker App                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────┐     ┌──────────────────┐                      │
│  │   App Level      │     │  Service Level   │                      │
│  │   cacheConfig    │     │  addInterceptor  │                      │
│  └────────┬─────────┘     └────────┬─────────┘                      │
│           │                        │                                 │
│           └────────────┬───────────┘                                 │
│                        ▼                                             │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │              Interceptor Manager                             │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │   │
│  │  │ Interceptor │  │ Interceptor │  │ Interceptor │          │   │
│  │  │   + Cache   │  │   + Cache   │  │   + Cache   │          │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘          │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                        │                                             │
│                        ▼                                             │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                   Storage Layer                              │   │
│  │  ┌─────────────────┐        ┌─────────────────────┐         │   │
│  │  │ Session Storage │        │ Persistent Storage  │         │   │
│  │  │   (In-Memory)   │        │   (AsyncStorage)    │         │   │
│  │  │   Lost on       │        │   Survives app      │         │   │
│  │  │   app restart   │        │   restart           │         │   │
│  │  └─────────────────┘        └─────────────────────┘         │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

# 📦 Three Repositories Involved

| Repository | Purpose | Key Files |
|------------|---------|-----------|
| **wavemaker-ui-variables** | Core interceptor & storage infrastructure | `storage.ts`, `cache-interceptor.ts`, `interceptor.ts` |
| **wavemaker-rn-runtime** | React Native implementation | `interceptor.factory.ts`, `persistent.storage.ts`, `service-variable.ts` |
| **wavemaker-rn-codegen** | App template generation | `app.template` |

---

# 🌐 App Level Configuration

## What is App Level?

Global cache settings that apply to **ALL API calls** across the entire application.

## Configuration Structure

```javascript
appConfig.cacheConfig = {
  enabled: true,                    // Master switch
  defaults: {
    type: 'session',                // 'session' | 'persistent'
    timeout: 5 * 60 * 1000,         // 5 minutes
    passThrough: true,              // Return cached, refresh in background
    maxEntries: 100,                // Max cache entries
    cleanupInterval: 30 * 60 * 1000 // Cleanup every 30 min
  },
  exclude: [                        // URLs to exclude from caching
    '/api/auth/*',
    '/api/realtime/*'
  ]
};
```

---

# 🌐 App Level - How It Works

```
┌─────────────────────────────────────────────────────────────────────┐
│                         App Startup                                  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│  componentDidMount()                                                 │
│  └── initializeCacheServices()                                       │
│       │                                                              │
│       ├── Check: cacheConfig.enabled === true?                       │
│       │                                                              │
│       ├── Configure maxEntries:                                      │
│       │   SessionStorageService.configure({ maxEntries: 100 })       │
│       │                                                              │
│       └── Start TTL Cleanup:                                         │
│           SessionStorageService.scheduleTTLCleanup(interval)         │
│           OR                                                         │
│           PersistentStorageService.scheduleTTLCleanup(interval)      │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    App Running                                       │
│  • All GET requests automatically cached (if not excluded)          │
│  • TTL cleanup runs periodically                                     │
│  • LRU eviction when cache is full                                  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│  componentWillUnmount()                                              │
│  └── stopAllCacheCleanup()                                           │
└─────────────────────────────────────────────────────────────────────┘
```

---

# 📄 Service/Page Level Configuration

## What is Service/Page Level?

Custom cache settings for **specific API endpoints** defined at the page or service level.

## Two Ways to Add Interceptors

### 1. Automatic (via cacheConfig)
```javascript
// All GET requests cached automatically based on app-level config
// No code needed!
```

### 2. Manual (via addServiceVariableInterceptor)
```javascript
import { addServiceVariableInterceptor } from 
  '@wavemaker/app-rn-runtime/variables/interceptor/interceptor.factory';

// In page script or app.js
addServiceVariableInterceptor({
  url: '/api/products',
  method: 'GET',
  cache: {
    type: 'persistent',           // Override app default
    timeout: 10 * 60 * 1000,      // 10 minutes
    passThrough: false            // Wait for fresh data
  }
});
```

---

# 📄 Page Level Example

```javascript
// In Page1.script.js

Page.onReady = function() {
  
  // Cache products API with custom settings
  addServiceVariableInterceptor({
    url: '/api/products',
    method: 'GET',
    cache: {
      type: 'persistent',     // Survives app restart
      timeout: 30 * 60 * 1000 // 30 minutes
    }
  });
  
  // Cache with custom match logic
  addServiceVariableInterceptor({
    url: '/api/orders',
    match: (context) => {
      // Only cache if user is logged in
      return context.isAuthenticated;
    },
    cache: {
      type: 'session',
      timeout: 5 * 60 * 1000
    }
  });
  
  // Custom intercept logic
  addServiceVariableInterceptor({
    url: '/api/user/profile',
    intercept: async (context) => {
      // Custom offline handling
      if (!context.isOnline) {
        return await getOfflineProfile();
      }
      return await context.proceed();
    }
  });
};
```

---

# 🔄 Request Flow - With Cache

```
┌──────────────────────────────────────────────────────────────────────┐
│                   ServiceVariable.invoke()                            │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│  addCacheInterceptorIfEnabled()                                       │
│  ├── Is GET request?                                                  │
│  ├── Is cacheConfig.enabled?                                          │
│  ├── Is URL excluded?                                                 │
│  └── Register interceptor with cache settings                         │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      makeHttpCall()                                   │
│  └── interceptService.intercept(context)                              │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    CacheInterceptor                                   │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  1. Check cache for existing data                               │  │
│  │     └── Key: API_INTERCEPTOR_CACHE./api/products?id=1           │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                              │                                        │
│              ┌───────────────┴───────────────┐                       │
│              ▼                               ▼                        │
│     ┌─────────────────┐            ┌─────────────────┐               │
│     │  CACHE HIT ✓    │            │  CACHE MISS ✗   │               │
│     │                 │            │                 │               │
│     │  passThrough?   │            │  Make HTTP call │               │
│     │  ├── Yes: Return│            │  Store response │               │
│     │  │   cached +   │            │  in cache       │               │
│     │  │   refresh    │            │                 │               │
│     │  └── No: Return │            │                 │               │
│     │      cached     │            │                 │               │
│     └─────────────────┘            └─────────────────┘               │
└──────────────────────────────────────────────────────────────────────┘
```

---

# 💾 Storage Types

## Session Storage (In-Memory)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SessionStorageService                             │
├─────────────────────────────────────────────────────────────────────┤
│  • Stored in memory (JavaScript object)                              │
│  • ❌ Lost when app is closed/restarted                              │
│  • ⚡ Very fast read/write                                           │
│  • 📦 Default max: 100 entries                                       │
│  • 🔄 LRU eviction when full                                         │
│                                                                      │
│  Best for:                                                           │
│  • Frequently changing data                                          │
│  • Data that should be fresh on app restart                         │
│  • Temporary caching during session                                  │
└─────────────────────────────────────────────────────────────────────┘
```

## Persistent Storage (AsyncStorage)

```
┌─────────────────────────────────────────────────────────────────────┐
│                  PersistentStorageService                            │
├─────────────────────────────────────────────────────────────────────┤
│  • Stored in React Native AsyncStorage                               │
│  • ✅ Survives app restart                                           │
│  • 🐢 Slightly slower (async I/O)                                    │
│  • 📦 Default max: 50 entries                                        │
│  • 🔄 LRU eviction when full                                         │
│                                                                      │
│  Best for:                                                           │
│  • Static/rarely changing data                                       │
│  • True offline support                                              │
│  • Data that should persist across sessions                         │
└─────────────────────────────────────────────────────────────────────┘
```

---

# 🔄 LRU Eviction Strategy

## What is LRU?

**Least Recently Used** - When cache is full, remove the entries that haven't been accessed recently.

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Cache at Capacity (100 entries)                   │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Step 1: Clean expired TTL entries first                            │
│  (Removes entries where TTL < current time)                         │
└─────────────────────────────────────────────────────────────────────┘
                              │
                   Still at capacity?
                              │
              ┌───────────────┴───────────────┐
              │ No                            │ Yes
              ▼                               ▼
┌─────────────────────┐         ┌─────────────────────────────────────┐
│ Done! Add new entry │         │ Step 2: Sort by lastAccessedAt      │
└─────────────────────┘         │                                     │
                                │ Step 3: Remove 10% oldest entries   │
                                │         (e.g., 10 out of 100)       │
                                │                                     │
                                │ Step 4: Add new entry               │
                                └─────────────────────────────────────┘
```

---

# ⚙️ Configuration Options Reference

## cacheConfig Structure

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `enabled` | boolean | false | Master switch for caching |
| `defaults.type` | 'session' \| 'persistent' | 'session' | Storage type |
| `defaults.timeout` | number (ms) | 300000 (5 min) | Cache TTL |
| `defaults.passThrough` | boolean | true | Return cached + refresh |
| `defaults.maxEntries` | number | 100 (session) / 50 (persistent) | Max cache entries |
| `defaults.cleanupInterval` | number (ms) | 1800000 (30 min) | TTL cleanup interval |
| `exclude` | string[] | [] | URL patterns to exclude |

---

# 🎭 Demo Scenarios

## Scenario 1: Basic Caching

```javascript
// App Config
cacheConfig = {
  enabled: true,
  defaults: { type: 'session', timeout: 5 * 60 * 1000 }
};

// User Action:
// 1. Open Products page → API call made → Data cached
// 2. Navigate away
// 3. Return to Products page → Data from cache (instant!)
// 4. Wait 5 minutes → Cache expires → Fresh API call
```

---

## Scenario 2: Offline Support

```javascript
// App Config
cacheConfig = {
  enabled: true,
  defaults: { type: 'persistent', timeout: 60 * 60 * 1000 } // 1 hour
};

// User Action:
// 1. Open app online → Fetch data → Cached to AsyncStorage
// 2. Close app
// 3. Go offline (airplane mode)
// 4. Open app → Data available from persistent cache!
```

---

## Scenario 3: Pass-Through Mode

```javascript
// With passThrough: true (default)

// User opens Products page:
// 1. Check cache → Found cached data
// 2. Immediately show cached data (instant UI)
// 3. Make API call in background
// 4. Update cache with fresh data
// 5. UI refreshes with new data (if different)

// Result: User sees instant response + eventual fresh data
```

---

## Scenario 4: Exclude Sensitive APIs

```javascript
// App Config
cacheConfig = {
  enabled: true,
  defaults: { type: 'session' },
  exclude: [
    '/api/auth/*',        // Never cache auth endpoints
    '/api/payments/*',    // Never cache payment data
    '/api/realtime/*'     // Never cache realtime data
  ]
};

// User Action:
// 1. Call /api/products → CACHED
// 2. Call /api/auth/login → NOT cached (excluded)
// 3. Call /api/payments/status → NOT cached (excluded)
```

---

# 📊 Comparison: App Level vs Service Level

| Aspect | App Level | Service Level |
|--------|-----------|---------------|
| **Scope** | All APIs | Specific API |
| **Configuration** | `appConfig.cacheConfig` | `addServiceVariableInterceptor()` |
| **Override** | Sets defaults | Overrides app defaults |
| **Use Case** | Global caching policy | Custom per-API settings |
| **Exclude** | Via `exclude` array | N/A (don't add interceptor) |

---

# 🔧 Implementation Files

## wavemaker-ui-variables

```
src/interceptor/
├── storage.ts              # SessionStorageService, TemporaryStorageService
├── cache-interceptor.ts    # CacheInterceptor class
├── interceptor.ts          # BaseInterceptor, Interceptor interface
├── interceptor.manager.ts  # InterceptorManager
├── intercept.service.ts    # InterceptService
└── index.ts                # Exports
```

## wavemaker-rn-runtime

```
src/variables/interceptor/
├── interceptor.factory.ts      # addServiceVariableInterceptor, ensureCacheCleanup
├── persistent.storage.ts       # PersistentStorageService (AsyncStorage)
├── service-variable-interceptor.ts # ServiceVariableInterceptor
└── intercept-context.impl.ts   # ServiceVariableContext

src/variables/
└── service-variable.ts         # addCacheInterceptorIfEnabled, isUrlExcluded
```

## wavemaker-rn-codegen

```
src/templates/
└── app.template               # initializeCacheServices, stopAllCacheCleanup
```

---

# ✅ Best Practices

1. **Use Session for dynamic data** - Products, orders, user lists
2. **Use Persistent for static data** - Categories, countries, configurations
3. **Exclude auth endpoints** - Never cache login/token APIs
4. **Set appropriate TTL** - Balance freshness vs performance
5. **Enable passThrough** - Better UX with instant + fresh data
6. **Monitor cache size** - Adjust maxEntries based on app needs
7. **Test offline scenarios** - Verify persistent cache works

---

# 🎯 Key Takeaways

1. **Two-level configuration**: App Level (global) + Service Level (custom)
2. **Two storage types**: Session (memory) + Persistent (AsyncStorage)
3. **Automatic for GET requests** when `cacheConfig.enabled = true`
4. **LRU eviction** prevents unbounded cache growth
5. **Pass-through mode** provides best UX
6. **Exclude patterns** support wildcards

---

# 🙋 Questions?

## Contact

For any questions or issues, please reach out to the mobile team.

---

# 📚 Appendix: Code Examples

## Full App Config Example

```javascript
// In bootstrap.js or app config
appConfig.cacheConfig = {
  enabled: true,
  defaults: {
    type: 'session',
    timeout: 5 * 60 * 1000,
    passThrough: true,
    maxEntries: 100,
    cleanupInterval: 30 * 60 * 1000
  },
  exclude: [
    '/api/auth/*',
    '/api/security/*',
    '/services/websocket/*'
  ]
};
```

## Full Page Level Example

```javascript
// In Page.script.js
Page.onReady = function() {
  
  // Override app defaults for specific API
  addServiceVariableInterceptor({
    url: '/api/static-data/countries',
    cache: {
      type: 'persistent',
      timeout: 24 * 60 * 60 * 1000, // 24 hours
      passThrough: false
    }
  });
  
  // Custom offline handler
  addServiceVariableInterceptor({
    url: '/api/user/dashboard',
    intercept: async (context) => {
      if (!context.isOnline) {
        // Return last known data when offline
        const cached = await context.stores.persistent.getItem('dashboard');
        if (cached) {
          context.variable.dataSet = cached;
          return cached;
        }
        throw new Error('No offline data available');
      }
      return await context.proceed();
    }
  });
};
```

---

*End of Presentation*


