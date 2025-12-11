import { StorageService, CacheEntry, CacheStats, StorageConfig  } from "@wavemaker/variables/src/interceptor";
import asyncStorageService from "@wavemaker/app-rn-runtime/core/storage.service";

let KEYS_STORED = {} as Record<string, boolean>;


const PERSISTANT_STORAGE_KEYS = "PERSISTANT_STORAGE_KEYS";

const DEFAULT_MAX_ENTRIES = 100;

export class PersistentStorageService implements StorageService {
    static maxEntries: number = DEFAULT_MAX_ENTRIES;
    static cleanupIntervalId: NodeJS.Timeout | null = null;

    private constructor(private keyPrefix: string) {}

    static configure(config: StorageConfig) {
        if (config.maxEntries !== undefined && config.maxEntries > 0) {
            PersistentStorageService.maxEntries = config.maxEntries;
        }
    }

    static addKey(key: string) {
        KEYS_STORED[key] = true;
        asyncStorageService.setItem(PERSISTANT_STORAGE_KEYS, JSON.stringify(KEYS_STORED));
    }

    static removeKey(key: string) {
        delete KEYS_STORED[key];
        asyncStorageService.setItem(PERSISTANT_STORAGE_KEYS, JSON.stringify(KEYS_STORED));
    }

    getKey(key: string) {
        return this.keyPrefix + '_ps_' + key;
    }

    public async setItem(key: string, value: any, ttl: number) {
        const fullKey = this.getKey(key);
        
        if (!KEYS_STORED[fullKey]) {
            await this.evictIfNeeded();
        }

        await asyncStorageService.setItem(fullKey, JSON.stringify({
            key: fullKey,
            value,
            createdAt: Date.now(),
            lastAccessedAt: Date.now(),
            ttl: ttl && ttl > 0 ? Date.now() + ttl : undefined
        } as CacheEntry));
        PersistentStorageService.addKey(fullKey);
    }

    public async getItem(key: string) {
        const fullKey = this.getKey(key);
        const entryStr = await asyncStorageService.getItem(fullKey);
        if (entryStr) {
            const entry = JSON.parse(entryStr);
            if (entry.ttl && entry.ttl < Date.now()) {
                await asyncStorageService.removeItem(fullKey);
                PersistentStorageService.removeKey(fullKey);
                return undefined;
            }
            await asyncStorageService.setItem(fullKey, JSON.stringify({
                ...entry,
                lastAccessedAt: Date.now()
            } as CacheEntry));
            return entry.value;
        }
        return undefined;
    }

    public async removeItem(key: string) {
        const fullKey = this.getKey(key);
        await asyncStorageService.removeItem(fullKey);
        PersistentStorageService.removeKey(fullKey);
    }

    public async clear() {
        return Promise.all(Object.keys(KEYS_STORED).map(async (key) => {
            await asyncStorageService.removeItem(key);
            PersistentStorageService.removeKey(key);
        }));
    }

    /**
     * Evict least recently used entries if cache is at max capacity
     */
    private async evictIfNeeded(): Promise<void> {
        const currentCount = Object.keys(KEYS_STORED).length;
        
        if (currentCount < PersistentStorageService.maxEntries) {
            return;
        }

        await PersistentStorageService.cleanEntriesWithExpiredTTL();

        const countAfterCleanup = Object.keys(KEYS_STORED).length;
        if (countAfterCleanup < PersistentStorageService.maxEntries) {
            return;
        }

        const entriesToEvict = Math.max(1, Math.floor(PersistentStorageService.maxEntries * 0.1));
        await this.evictLRU(entriesToEvict);
    }

    private async evictLRU(count: number): Promise<void> {
        const entries: Array<{ key: string; lastAccessedAt: number }> = [];

        await Promise.all(
            Object.keys(KEYS_STORED).map(async (key) => {
                const entryStr = await asyncStorageService.getItem(key);
                if (entryStr) {
                    const entry = JSON.parse(entryStr) as CacheEntry;
                    entries.push({
                        key,
                        lastAccessedAt: entry.lastAccessedAt || entry.createdAt || 0
                    });
                }
            })
        );
        entries.sort((a, b) => a.lastAccessedAt - b.lastAccessedAt);
        for (let i = 0; i < Math.min(count, entries.length); i++) {
            await asyncStorageService.removeItem(entries[i].key);
            PersistentStorageService.removeKey(entries[i].key);
        }
    }

    static getInstance(keyPrefix: string) {
        return new PersistentStorageService(keyPrefix);
    }

    static async cleanEntriesWithExpiredTTL(): Promise<number> {
        let cleanedCount = 0;
        await Promise.all(Object.keys(KEYS_STORED).map(async (key) => {
            const entryStr = await asyncStorageService.getItem(key);
            if (entryStr) {
                const entry = JSON.parse(entryStr);
                if (entry.ttl && entry.ttl < Date.now()) {
                    await asyncStorageService.removeItem(key);
                    PersistentStorageService.removeKey(key);
                    cleanedCount++;
                }
            }
        }));
        return cleanedCount;
    }

    static async init() {
        KEYS_STORED = JSON.parse(await asyncStorageService.getItem(PERSISTANT_STORAGE_KEYS) || '{}');
    }

    static scheduleTTLCleanup(interval = 60 * 1000) {
        if (PersistentStorageService.cleanupIntervalId) {
            clearInterval(PersistentStorageService.cleanupIntervalId);
        }
        PersistentStorageService.cleanupIntervalId = setInterval(
            PersistentStorageService.cleanEntriesWithExpiredTTL,
            interval
        );
    }

    static stopCleanup() {
        if (PersistentStorageService.cleanupIntervalId) {
            clearInterval(PersistentStorageService.cleanupIntervalId);
            PersistentStorageService.cleanupIntervalId = null;
        }
    }
}
