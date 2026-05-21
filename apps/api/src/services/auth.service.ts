// ====================================================
// Authentication Service
// ====================================================

import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { randomUUID } from 'crypto'
import speakeasy from 'speakeasy'
import QRCode from 'qrcode'
import type { AuthTokenPayload, AuthTokens } from '@dosholyreel/types'
import { User } from '../models/user.model'
import { cacheSet, cacheDel } from '../config/redis'
import { logger } from '../utils/logger'
import {
  AppError,
  UnauthorizedError,
  NotFoundError,
  ConflictError,
} from '../middleware/error.middleware'

export class AuthService {
  // ---- Token Generation ----
  generateTokens(payload: AuthTokenPayload): AuthTokens {
    const secret = process.env['JWT_SECRET']!
    const refreshSecret = process.env['JWT_REFRESH_SECRET']!
    const accessExpires = process.env['JWT_ACCESS_EXPIRES'] ?? '15m'
    const refreshExpires = process.env['JWT_REFRESH_EXPIRES'] ?? '7d'

    const accessToken = jwt.sign(payload, secret, { expiresIn: accessExpires } as jwt.SignOptions)
    const refreshToken = jwt.sign(
      { userId: payload.userId, sessionId: payload.sessionId },
      refreshSecret,
      { expiresIn: refreshExpires } as jwt.SignOptions
    )

    return {
      accessToken,
      refreshToken,
      expiresIn: this.parseDuration(accessExpires),
    }
  }

  // ---- Register ----
  async register(data: {
    email: string
    password: string
    firstName: string
    lastName: string
    username: string
    role?: string
  }) {
    const existingEmail = await User.findOne({ email: data.email, isDeleted: false })
    if (existingEmail) throw new ConflictError('An account with this email already exists')

    const existingUsername = await User.findOne({ username: data.username, isDeleted: false })
    if (existingUsername) throw new ConflictError('Username is already taken')

    const { User: UserModel } = await import('../models/user.model')
    // @ts-expect-error static method added manually
    const passwordHash = await UserModel.hashPassword(data.password)

    const emailToken = crypto.randomBytes(32).toString('hex')
    const emailTokenHash = crypto.createHash('sha256').update(emailToken).digest('hex')

    const user = await User.create({
      email: data.email,
      username: data.username,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      displayName: `${data.firstName} ${data.lastName}`,
      role: data.role ?? 'user',
      auth: {
        emailVerified: false,
        emailVerifyToken: emailTokenHash,
        emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        providers: [],
        mfaEnabled: false,
        mfaBackupCodes: [],
        refreshTokens: [],
      },
    })

    logger.info(`New user registered: ${user.email} (${user.role})`)
    return { user, emailToken }
  }

  // ---- Login ----
  async login(
    email: string,
    password: string,
    mfaCode?: string,
    deviceInfo?: string,
    ipAddress?: string
  ) {
    const user = await User.findOne({ email, isDeleted: false }).select('+passwordHash +auth')
    if (!user) throw new UnauthorizedError('Invalid email or password')

    if (!user.isActive || user.isBanned) {
      throw new AppError('Account has been suspended. Contact support.', 403, 'ACCOUNT_SUSPENDED')
    }

    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) throw new UnauthorizedError('Invalid email or password')

    // MFA check
    if (user.auth.mfaEnabled) {
      if (!mfaCode) {
        throw new AppError('MFA code required', 400, 'MFA_REQUIRED')
      }
      const isValidMfa = speakeasy.totp.verify({
        secret: user.auth.mfaSecret!,
        encoding: 'base32',
        token: mfaCode,
        window: 1,
      })
      if (!isValidMfa) throw new UnauthorizedError('Invalid MFA code')
    }

    const sessionId = randomUUID()
    const payload: AuthTokenPayload = {
      userId: user.id as string,
      email: user.email,
      role: user.role as AuthTokenPayload['role'],
      sessionId,
    }

    const tokens = this.generateTokens(payload)

    // Store refresh token (hashed)
    const refreshTokenHash = crypto
      .createHash('sha256')
      .update(tokens.refreshToken)
      .digest('hex')

    user.auth.refreshTokens.push({
      token: refreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      deviceInfo,
      createdAt: new Date(),
    })

    // Cleanup old refresh tokens
    user.auth.refreshTokens = user.auth.refreshTokens.filter((t) => t.expiresAt > new Date())

    user.lastLoginAt = new Date()
    user.lastLoginIp = ipAddress
    await user.save()

    return { tokens, user: user.getPublicProfile() }
  }

  // ---- Refresh Token ----
  async refreshToken(refreshToken: string) {
    const refreshSecret = process.env['JWT_REFRESH_SECRET']!
    const payload = jwt.verify(refreshToken, refreshSecret) as {
      userId: string
      sessionId: string
    }

    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex')
    const user = await User.findById(payload.userId).select('+auth.refreshTokens')
    if (!user) throw new UnauthorizedError('User not found')

    const storedToken = user.auth.refreshTokens.find((t) => t.token === tokenHash)
    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedError('Invalid or expired refresh token')
    }

    const newSessionId = randomUUID()
    const newPayload: AuthTokenPayload = {
      userId: user.id as string,
      email: user.email,
      role: user.role as AuthTokenPayload['role'],
      sessionId: newSessionId,
    }

    const tokens = this.generateTokens(newPayload)
    const newHash = crypto.createHash('sha256').update(tokens.refreshToken).digest('hex')

    // Rotate refresh token
    user.auth.refreshTokens = user.auth.refreshTokens.filter((t) => t.token !== tokenHash)
    user.auth.refreshTokens.push({
      token: newHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    })
    await user.save()

    return tokens
  }

  // ---- Logout (revoke token) ----
  async logout(sessionId: string, accessToken: string) {
    // Revoke in Redis for the remaining TTL of the access token
    await cacheSet(`revoked:${sessionId}`, true, 15 * 60) // 15 min
    logger.info(`Session revoked: ${sessionId}`)
  }

  // ---- MFA Setup ----
  async setupMFA(userId: string) {
    const user = await User.findById(userId)
    if (!user) throw new NotFoundError('User')
    if (user.auth.mfaEnabled) throw new ConflictError('MFA is already enabled')

    const secret = speakeasy.generateSecret({
      name: `DOSHOLYREEL-AI (${user.email})`,
      length: 20,
    })

    // Save secret temporarily (not confirmed yet)
    await User.updateOne(
      { _id: userId },
      { 'auth.mfaSecret': secret.base32 }
    )

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!)
    const backupCodes = Array.from({ length: 8 }, () =>
      crypto.randomBytes(4).toString('hex').toUpperCase()
    )

    return { secret: secret.base32, qrCodeUrl, backupCodes }
  }

  private parseDuration(duration: string): number {
    const units: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 }
    const match = duration.match(/^(\d+)([smhd])$/)
    if (!match) return 900
    return parseInt(match[1]!) * (units[match[2]!] ?? 1)
  }
}
