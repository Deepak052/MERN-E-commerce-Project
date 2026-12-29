import cacheClient from '../config/redis.js';

// Caching middleware that intercepts GET requests and serves them from cache if present
export const cache = (ttlInSeconds = 300) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const key = `shopsphere:cache:${req.originalUrl}`;
    try {
      const cachedResponse = await cacheClient.get(key);
      if (cachedResponse) {
        // Parse and send the cached response directly
        return res.json(JSON.parse(cachedResponse));
      }

      // Override res.json to capture response payload
      const originalJson = res.json;
      res.json = function (body) {
        // Restore original function
        res.json = originalJson;
        // Save to cache (async, non-blocking)
        cacheClient.set(key, JSON.stringify(body), ttlInSeconds).catch((err) => {
          console.error(`Cache store failed for key ${key}:`, err);
        });
        // Send actual response
        return res.json(body);
      };

      next();
    } catch (err) {
      console.error('Cache middleware error:', err);
      next();
    }
  };
};

// Eviction utility to clear cache keys matching a pattern (e.g. products, categories)
export const clearCache = async (pattern) => {
  try {
    const keysToInvalidate = await cacheClient.keys(pattern);
    if (keysToInvalidate && keysToInvalidate.length > 0) {
      await Promise.all(keysToInvalidate.map((key) => cacheClient.del(key)));
      console.log(`Cache cleared for pattern: ${pattern} (${keysToInvalidate.length} keys evicted)`);
    }
  } catch (err) {
    console.error(`Cache invalidation failed for pattern ${pattern}:`, err);
  }
};

// Middleware to automatically invalidate caches on successful mutations
export const invalidateCache = (patterns) => {
  return (req, res, next) => {
    res.on('finish', () => {
      // Clear caches after request finishes successfully
      if (res.statusCode >= 200 && res.statusCode < 300) {
        patterns.forEach((pattern) => {
          clearCache(pattern).catch((err) => {
            console.error(`Post-response cache clear failed for pattern ${pattern}:`, err);
          });
        });
      }
    });
    next();
  };
};
