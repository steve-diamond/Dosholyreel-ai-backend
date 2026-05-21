// ====================================================
// Security Middleware Collection
// ====================================================

import type { Request, Response, NextFunction } from 'express'
import xss from 'xss'
import rateLimit from 'express-rate-limit'

export const securityMiddleware = {
  // Sanitize all request body keys against XSS
  sanitizeBody(req: Request, _res: Response, next: NextFunction): void {
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeObject(req.body) as Record<string, unknown>
    }
    next()
  },

  // Add security-related response headers
  additionalHeaders(_req: Request, res: Response, next: NextFunction): void {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    next()
  },

  // Stricter rate limit for auth endpoints
  authLimiter: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
      success: false,
      message: 'Too many authentication attempts. Try again in 15 minutes.',
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
    },
    standardHeaders: true,
    legacyHeaders: false,
  }),

  // Rate limit for AI-heavy operations
  aiLimiter: rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 60,
    message: {
      success: false,
      message: 'AI generation limit reached.',
      code: 'AI_RATE_LIMIT_EXCEEDED',
    },
    standardHeaders: true,
    legacyHeaders: false,
  }),
}

function sanitizeObject(obj: unknown): unknown {
  if (typeof obj === 'string') {
    return xss(obj)
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject)
  }
  if (obj !== null && typeof obj === 'object') {
    const sanitized: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      sanitized[key] = sanitizeObject(value)
    }
    return sanitized
  }
  return obj
}
