// ====================================================
// Authentication Types
// ====================================================

import type { ID, Role } from './common.types'

export interface AuthTokenPayload {
  userId: ID
  email: string
  role: Role
  sessionId: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface LoginCredentials {
  email: string
  password: string
  mfaCode?: string
}

export interface RegisterCredentials {
  email: string
  password: string
  firstName: string
  lastName: string
  role?: 'creator' | 'pastor' | 'church_admin' | 'user'
  inviteCode?: string
}

export interface OAuthProfile {
  provider: 'google' | 'facebook'
  providerId: string
  email: string
  firstName: string
  lastName: string
  avatarUrl?: string
}

export interface MFASetup {
  secret: string
  qrCodeUrl: string
  backupCodes: string[]
}

export interface PasswordResetRequest {
  email: string
}

export interface PasswordReset {
  token: string
  newPassword: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface Session {
  id: ID
  userId: ID
  deviceInfo?: DeviceInfo
  ipAddress: string
  userAgent: string
  isActive: boolean
  lastActiveAt: Date
  expiresAt: Date
  createdAt: Date
}

export interface DeviceInfo {
  platform: string
  browser?: string
  os?: string
  deviceType: 'mobile' | 'tablet' | 'desktop'
  isMobile: boolean
}
