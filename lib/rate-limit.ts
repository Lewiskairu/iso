// Simple in-memory rate limiter
// Note: In a serverless/multi-instance environment (like production Vercel without persistent caching),
// this only limits within a single lambda instance. Robust implementations should use Redis (e.g. Upstash).

interface RateLimitTracker {
    [key: string]: {
        count: number
        resetAt: number
    }
}

const rateLimiter: RateLimitTracker = {}

// Cleans up expired entries periodically to prevent memory leaks
function cleanup() {
    const now = Date.now()
    for (const key in rateLimiter) {
        if (rateLimiter[key].resetAt < now) {
            delete rateLimiter[key]
        }
    }
}

setInterval(cleanup, 60000) // Cleanup every minute

/**
 * Rate limits requests based on IP address or identifier.
 * Returns true if request should be allowed, false if blocked.
 */
export function countAndCheckRateLimit(
    identifier: string,
    limit: number = 5,
    windowMs: number = 60000 // default 1 minute window
): { allowed: boolean; remaining: number; resetAt: number } {
    const now = Date.now()

    // If entry doesn't exist or has expired, create fresh entry
    if (!rateLimiter[identifier] || rateLimiter[identifier].resetAt < now) {
        rateLimiter[identifier] = {
            count: 1,
            resetAt: now + windowMs
        }
        return { allowed: true, remaining: limit - 1, resetAt: rateLimiter[identifier].resetAt }
    }

    // Entry exists and hasn't expired
    rateLimiter[identifier].count++

    const currentCount = rateLimiter[identifier].count
    const resetAt = rateLimiter[identifier].resetAt

    if (currentCount > limit) {
        return { allowed: false, remaining: 0, resetAt }
    }

    return { allowed: true, remaining: limit - currentCount, resetAt }
}
