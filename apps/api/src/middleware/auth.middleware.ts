// ====================================================
// Authentication Middleware (JWT + RBAC)
// ====================================================

import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import type { AuthTokenPayload } from '@dosholyreel/types'
import type { Role } from '@dosholyreel/types'
import { UnauthorizedError, ForbiddenError } from './error.middleware'
import { cacheGet } from '../config/redis'

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization']
  const cookieToken = req.cookies?.['access_token'] as string | undefined

  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : cookieToken

  if (!token) {
    throw new UnauthorizedError('Authentication token required')
  }

  const secret = process.env['JWT_SECRET']
  if (!secret) throw new Error('JWT_SECRET not configured')

  const payload = jwt.verify(token, secret) as AuthTokenPayload

  // Check if token is revoked (logged out)
  cacheGet<boolean>(`revoked:${payload.sessionId}`)
    .then((isRevoked) => {
      if (isRevoked) {
        throw new UnauthorizedError('Token has been revoked')
      }
      req.user = payload
      next()
    })
    .catch(next)
}

export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization']
  const cookieToken = req.cookies?.['access_token'] as string | undefined
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : cookieToken

  if (!token) {
    next()
    return
  }

  try {
    const secret = process.env['JWT_SECRET']!
    req.user = jwt.verify(token, secret) as AuthTokenPayload
  } catch {
    // ignore — optional auth
  }
  next()
}

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError()
    }
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(
        `Access denied. Required roles: ${roles.join(', ')}`
      )
    }
    next()
  }
}

// Verify ownership or admin
export function authorizeOwnerOrAdmin(
  getResourceUserId: (req: Request) => string | undefined
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) throw new UnauthorizedError()

    const resourceUserId = getResourceUserId(req)
    const isOwner = resourceUserId === req.user.userId
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role)

    if (!isOwner && !isAdmin) {
      throw new ForbiddenError('You do not have permission to perform this action')
    }
    next()
  }
}
