// ====================================================
// Validate Middleware (express-validator)
// ====================================================

import type { Request, Response, NextFunction } from 'express'
import { validationResult } from 'express-validator'
import { ValidationError } from './error.middleware'

export function validate(req: Request, _res: Response, next: NextFunction): void {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const formatted: Record<string, string[]> = {}
    for (const error of errors.array()) {
      const field = 'path' in error ? (error.path as string) : 'general'
      formatted[field] = formatted[field] ?? []
      formatted[field].push(error.msg as string)
    }
    throw new ValidationError(formatted)
  }
  next()
}
