// ====================================================
// DOSHOLYREEL-AI API Server Entry Point
// ====================================================

import 'express-async-errors'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import hpp from 'hpp'

import { connectDatabase } from './config/database'
import { connectRedis } from './config/redis'
import { logger } from './utils/logger'
import { errorHandler } from './middleware/error.middleware'
import { rateLimiter } from './middleware/rateLimit.middleware'
import { securityMiddleware } from './middleware/security.middleware'
import { requestLogger } from './middleware/requestLogger.middleware'

// Route imports
import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import churchRoutes from './routes/church.routes'
import videoRoutes from './routes/video.routes'
import aiRoutes from './routes/ai.routes'
import socialRoutes from './routes/social.routes'
import communityRoutes from './routes/community.routes'
import prayerRoutes from './routes/prayer.routes'
import analyticsRoutes from './routes/analytics.routes'
import billingRoutes from './routes/billing.routes'
import notificationRoutes from './routes/notification.routes'
import adminRoutes from './routes/admin.routes'
import webhookRoutes from './routes/webhook.routes'
import healthRoutes from './routes/health.routes'

const app = express()

// ============ TRUST PROXY (for Cloudflare/Nginx) ============
app.set('trust proxy', 1)

// ============ SECURITY HEADERS ============
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  })
)

// ============ CORS ============
const corsOrigins = process.env['CORS_ORIGINS']?.split(',') ?? ['http://localhost:3000']
app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'X-Client-Version'],
    exposedHeaders: ['X-Request-ID', 'X-RateLimit-Limit', 'X-RateLimit-Remaining'],
  })
)

// ============ BODY PARSING ============
// Webhook routes need raw body — mount before JSON parser
app.use('/api/webhooks', express.raw({ type: 'application/json' }))

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(cookieParser(process.env['COOKIE_SECRET']))
app.use(compression())

// ============ HTTP PARAMETER POLLUTION PROTECTION ============
app.use(hpp())

// ============ LOGGING ============
if (process.env['NODE_ENV'] !== 'test') {
  app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }))
}
app.use(requestLogger)

// ============ RATE LIMITING ============
app.use('/api/', rateLimiter)
app.use('/api/auth/', securityMiddleware.authLimiter)
app.use('/api/ai/', securityMiddleware.aiLimiter)

// ============ ROUTES ============
app.use('/health', healthRoutes)
app.use('/api/webhooks', webhookRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/churches', churchRoutes)
app.use('/api/videos', videoRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/social', socialRoutes)
app.use('/api/community', communityRoutes)
app.use('/api/prayers', prayerRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/billing', billingRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/admin', adminRoutes)

// ============ 404 HANDLER ============
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    code: 'ROUTE_NOT_FOUND',
  })
})

// ============ GLOBAL ERROR HANDLER ============
app.use(errorHandler)

// ============ SERVER STARTUP ============
const PORT = parseInt(process.env['PORT'] ?? '4000', 10)

async function startServer(): Promise<void> {
  try {
    await connectDatabase()
    await connectRedis()

    const server = app.listen(PORT, () => {
      logger.info(`🚀 DOSHOLYREEL-AI API running on port ${PORT}`)
      logger.info(`📦 Environment: ${process.env['NODE_ENV'] ?? 'development'}`)
      logger.info(`🌐 API URL: ${process.env['API_URL'] ?? `http://localhost:${PORT}`}`)
    })

    // ============ GRACEFUL SHUTDOWN ============
    const gracefulShutdown = (signal: string) => {
      logger.info(`Received ${signal}. Gracefully shutting down...`)
      server.close(() => {
        logger.info('HTTP server closed')
        process.exit(0)
      })
      // Force shutdown after 30s
      setTimeout(() => {
        logger.error('Forced shutdown after timeout')
        process.exit(1)
      }, 30_000)
    }

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
    process.on('SIGINT', () => gracefulShutdown('SIGINT'))

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', { promise, reason })
    })

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error)
      process.exit(1)
    })
  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

void startServer()

export default app
