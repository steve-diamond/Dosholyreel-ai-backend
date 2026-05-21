// ====================================================
// Request Logger Middleware
// ====================================================

import type { Request, Response, NextFunction } from 'express'
import { randomUUID } from 'crypto'
import { logger } from '../utils/logger'

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const requestId = randomUUID()
  const startTime = Date.now()

  // Attach request ID
  req.headers['x-request-id'] = requestId
  res.setHeader('X-Request-ID', requestId)

  res.on('finish', () => {
    const duration = Date.now() - startTime
    const logData = {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? req.ip,
      userAgent: req.headers['user-agent'],
      userId: req.user?.userId,
    }

    if (res.statusCode >= 500) {
      logger.error('Request error', logData)
    } else if (res.statusCode >= 400) {
      logger.warn('Request warning', logData)
    } else {
      logger.info('Request', logData)
    }
  })

  next()
}
