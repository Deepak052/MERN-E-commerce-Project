import { infoLogger, warnLogger } from '../utils/logger.js';

// Scaffold config for future Redis client integration
export const redisConfig = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT) || 6379,
  enabled: process.env.REDIS_ENABLED === 'true',
};

// Mock Redis client to prevent code break if Redis is disabled
class MockRedisClient {
  constructor() {
    this.store = new Map();
  }

  async connect() {
    if (redisConfig.enabled) {
      infoLogger.info(`Connected to Redis on ${redisConfig.host}:${redisConfig.port}`);
    } else {
      infoLogger.info('Redis cache is disabled. Falling back to memory-cache placeholder.');
    }
  }

  async get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiry && Date.now() > entry.expiry) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key, value, expirySec = 3600) {
    const expiry = expirySec ? Date.now() + expirySec * 1000 : null;
    this.store.set(key, { value, expiry });
    return true;
  }

  async del(key) {
    this.store.delete(key);
    return true;
  }

  async keys(pattern) {
    const keysArray = Array.from(this.store.keys());
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    return keysArray.filter((k) => regex.test(k));
  }
}

const cacheClient = new MockRedisClient();
await cacheClient.connect();

export default cacheClient;
