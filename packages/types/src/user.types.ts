// ====================================================
// User Types
// ====================================================

import type { ID, Role, VerificationStatus, GeoLocation, Language, Timestamps, SoftDelete, MediaAsset } from './common.types'

export interface UserProfile {
  bio?: string
  website?: string
  denomination?: string
  ministry?: string
  specialties?: string[]
  yearsInMinistry?: number
  socialLinks?: SocialLinks
  location?: GeoLocation
}

export interface SocialLinks {
  youtube?: string
  instagram?: string
  facebook?: string
  tiktok?: string
  twitter?: string
  website?: string
}

export interface UserPreferences {
  language: Language
  notifications: NotificationPreferences
  theme: 'dark' | 'light' | 'system'
  timezone: string
  autoPostEnabled: boolean
  defaultVideoTemplate?: string
}

export interface NotificationPreferences {
  email: boolean
  push: boolean
  sms: boolean
  inApp: boolean
  newsletter: boolean
  videoPublished: boolean
  newFollower: boolean
  prayerRequests: boolean
  communityUpdates: boolean
}

export interface User extends Timestamps, SoftDelete {
  id: ID
  email: string
  username: string
  firstName: string
  lastName: string
  displayName: string
  role: Role
  avatar?: MediaAsset
  coverImage?: MediaAsset
  profile?: UserProfile
  preferences: UserPreferences
  verificationStatus: VerificationStatus
  isEmailVerified: boolean
  isMfaEnabled: boolean
  lastLoginAt?: Date
  followersCount: number
  followingCount: number
  videosCount: number
  isActive: boolean
  subscriptionTier?: SubscriptionTier
  churchId?: ID
}

export type SubscriptionTier = 'free' | 'starter' | 'pro' | 'church' | 'enterprise'

export interface CreatorProfile extends User {
  role: 'creator'
  contentNiche: string[]
  totalViews: number
  totalLikes: number
  platforms: ConnectedPlatform[]
}

export interface PastorProfile extends User {
  role: 'pastor'
  churchId?: ID
  churchName?: string
  denomination?: string
  ordainedYear?: number
  licenseNumber?: string
  verificationDocuments?: MediaAsset[]
}

export interface ConnectedPlatform {
  platform: 'youtube' | 'instagram' | 'facebook' | 'tiktok' | 'twitter' | 'snapchat'
  platformUserId: string
  platformUsername: string
  accessToken: string
  refreshToken?: string
  tokenExpiresAt?: Date
  isActive: boolean
  followerCount?: number
  connectedAt: Date
}
