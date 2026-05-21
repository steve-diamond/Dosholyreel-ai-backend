// ====================================================
// Rate Limiting Middleware
// ====================================================

import rateLimit from 'express-rate-limit'
import slowDown from 'express-slow-down'
import { getRedisClient } from '../config/redis'
import type { Request } from 'express'

// Standard API rate limiter
export const rateLimiter = rateLimit({
  windowMs: parseInt(process.env['RATE_LIMIT_WINDOW_MS'] ?? '900000', 10), // 15 min
  max: parseInt(process.env['RATE_LIMIT_MAX'] ?? '100', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  keyGenerator: (req: Request) =>
    (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? req.ip ?? 'unknown',
})

// Speed limiter — gradually slows down repeat requestors
export const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000,
  delayAfter: 50,
  delayMs: (hits) => hits * 100,
})

// Auth endpoints — stricter
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 10,
  message: {
    success: false,
    message: 'Too many authentication attempts. Try again in 15 minutes.',
    code: 'AUTH_RATE_LIMIT_EXCEEDED',
  },
})

// AI generation — moderate
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50,
  message: {
    success: false,
    message: 'AI generation limit reached for this hour.',
    code: 'AI_RATE_LIMIT_EXCEEDED',
  },
})

// File upload limiter
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Upload limit reached.',
    code: 'UPLOAD_RATE_LIMIT_EXCEEDED',
  },
})
