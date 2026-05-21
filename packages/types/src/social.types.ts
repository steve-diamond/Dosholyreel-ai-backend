// ====================================================
// Social Platform Types
// ====================================================

import type { ID, Timestamps } from './common.types'

export type SocialPlatform = 'youtube' | 'instagram' | 'facebook' | 'tiktok' | 'twitter' | 'snapchat'

export interface SocialAccount {
  id: ID
  userId: ID
  platform: SocialPlatform
  platformUserId: string
  platformUsername: string
  platformDisplayName?: string
  platformAvatarUrl?: string
  accessToken: string // encrypted in DB
  refreshToken?: string // encrypted in DB
  tokenExpiresAt?: Date
  scopes: string[]
  isActive: boolean
  followerCount?: number
  lastSyncedAt?: Date
  connectedAt: Date
}

export interface PostSchedule extends Timestamps {
  id: ID
  videoId: ID
  userId: ID
  platforms: SocialPlatform[]
  scheduledAt: Date
  timezone: string
  status: 'scheduled' | 'processing' | 'completed' | 'failed' | 'cancelled'
  retryCount: number
  maxRetries: number
  errorMessage?: string
  publishedAt?: Date
}

export interface SocialMetrics {
  platform: SocialPlatform
  videoId: ID
  views: number
  likes: number
  comments: number
  shares: number
  reach?: number
  impressions?: number
  engagementRate: number
  fetchedAt: Date
}

export interface HashtagSet {
  id: ID
  userId: ID
  name: string
  hashtags: string[]
  niche: string
  platform?: SocialPlatform
  usageCount: number
  lastUsedAt?: Date
  createdAt: Date
}

export interface SocialOAuthState {
  platform: SocialPlatform
  userId: ID
  returnUrl: string
  expiresAt: Date
}

export interface YouTubeChannelInfo {
  channelId: string
  title: string
  description: string
  customUrl?: string
  subscriberCount: number
  videoCount: number
  viewCount: number
  thumbnailUrl?: string
}

export interface InstagramAccountInfo {
  accountId: string
  username: string
  biography?: string
  followersCount: number
  followsCount: number
  mediaCount: number
  profilePictureUrl?: string
  accountType: 'PERSONAL' | 'CREATOR' | 'BUSINESS'
}
