// ====================================================
// Health Check Routes
// ====================================================

import { Router } from 'express'
import mongoose from 'mongoose'
import { getRedisClient } from '../config/redis'

const router = Router()

router.get('/', async (_req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'healthy' : 'unhealthy'

  let redisStatus = 'unhealthy'
  try {
    const redis = getRedisClient()
    await redis.ping()
    redisStatus = 'healthy'
  } catch {
    redisStatus = 'unhealthy'
  }

  const status = dbStatus === 'healthy' && redisStatus === 'healthy' ? 'healthy' : 'degraded'

  res.status(status === 'healthy' ? 200 : 503).json({
    status,
    timestamp: new Date().toISOString(),
    version: process.env['npm_package_version'] ?? '1.0.0',
    environment: process.env['NODE_ENV'] ?? 'development',
    services: {
      database: dbStatus,
      redis: redisStatus,
    },
    uptime: process.uptime(),
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      unit: 'MB',
    },
  })
})

router.get('/ping', (_req, res) => {
  res.json({ pong: true, timestamp: new Date().toISOString() })
})

export default router
