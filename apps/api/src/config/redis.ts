// ====================================================
// Redis Connection
// ====================================================

import { Redis } from 'ioredis'
import { logger } from '../utils/logger'

let redisClient: Redis | null = null

export function getRedisClient(): Redis {
  if (!redisClient) {
    throw new Error('Redis not connected. Call connectRedis() first.')
  }
  return redisClient
}

export async function connectRedis(): Promise<void> {
  const redisUrl = process.env['REDIS_URL'] ?? 'redis://localhost:6379'

  redisClient = new Redis(redisUrl, {
    password: process.env['REDIS_PASSWORD'] || undefined,
    tls: process.env['REDIS_TLS'] === 'true' ? {} : undefined,
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    retryStrategy: (times) => {
      if (times > 10) {
        logger.error('Redis: Max retries exceeded')
        return null
      }
      return Math.min(times * 100, 3000)
    },
    reconnectOnError: (err) => {
      const targetErrors = ['READONLY', 'ETIMEDOUT']
      return targetErrors.some((e) => err.message.includes(e))
    },
  })

  redisClient.on('connect', () => logger.info('✅ Redis connected'))
  redisClient.on('error', (err) => logger.error('Redis error:', err))
  redisClient.on('close', () => logger.warn('Redis connection closed'))
  redisClient.on('reconnecting', () => logger.info('Redis reconnecting...'))

  // Wait for ready state
  await new Promise<void>((resolve, reject) => {
    redisClient!.once('ready', resolve)
    redisClient!.once('error', reject)
  })
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit()
    redisClient = null
    logger.info('Redis disconnected')
  }
}

// Utility: cache with TTL
export async function cacheSet(key: string, value: unknown, ttlSeconds = 3600): Promise<void> {
  const client = getRedisClient()
  await client.setex(key, ttlSeconds, JSON.stringify(value))
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = getRedisClient()
  const data = await client.get(key)
  return data ? (JSON.parse(data) as T) : null
}

export async function cacheDel(key: string): Promise<void> {
  const client = getRedisClient()
  await client.del(key)
}

export async function cacheDelPattern(pattern: string): Promise<void> {
  const client = getRedisClient()
  const keys = await client.keys(pattern)
  if (keys.length > 0) {
    await client.del(...keys)
  }
}
