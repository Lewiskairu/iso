// Simple in-memory cache for API responses and static data
// For production, consider using Redis

interface CacheItem<T> {
    data: T
    expiry: number
}

class SimpleCache {
    private cache = new Map<string, CacheItem<any>>()

    get<T>(key: string): T | null {
        const item = this.cache.get(key)
        if (!item) return null

        if (Date.now() > item.expiry) {
            this.cache.delete(key)
            return null
        }

        return item.data as T
    }

    set<T>(key: string, data: T, ttlSeconds: number = 300): void {
        this.cache.set(key, {
            data,
            expiry: Date.now() + (ttlSeconds * 1000)
        })
    }

    delete(key: string): void {
        this.cache.delete(key)
    }

    clear(): void {
        this.cache.clear()
    }

    // Clean up expired entries
    cleanup(): void {
        const now = Date.now()
        for (const [key, item] of this.cache.entries()) {
            if (now > item.expiry) {
                this.cache.delete(key)
            }
        }
    }
}

// Singleton instance
const cache = new SimpleCache()

// Run cleanup every 5 minutes
if (typeof window === 'undefined') {
    setInterval(() => cache.cleanup(), 5 * 60 * 1000)
}

export default cache

// Helper functions
export function getCached<T>(key: string): T | null {
    return cache.get<T>(key)
}

export function setCache<T>(key: string, data: T, ttlSeconds: number = 300): void {
    cache.set(key, data, ttlSeconds)
}

export function deleteCache(key: string): void {
    cache.delete(key)
}

export function clearCache(): void {
    cache.clear()
}
