// ====================================================
// Analytics Types
// ====================================================

import type { ID, Timestamps } from './common.types'
import type { SocialPlatform } from './social.types'

export interface VideoAnalytics extends Timestamps {
  id: ID
  videoId: ID
  userId: ID
  date: Date
  totalViews: number
  uniqueViews: number
  totalLikes: number
  totalComments: number
  totalShares: number
  watchTimeSeconds: number
  avgWatchTimeSeconds: number
  completionRate: number
  clickThroughRate: number
  platformBreakdown: PlatformMetrics[]
  demographicsAge?: AgeGroup[]
  demographicsGender?: GenderBreakdown
  topCountries?: CountryMetric[]
}

export interface PlatformMetrics {
  platform: SocialPlatform
  views: number
  likes: number
  comments: number
  shares: number
  reach: number
  impressions: number
  engagementRate: number
}

export interface AgeGroup {
  range: string
  percentage: number
}

export interface GenderBreakdown {
  male: number
  female: number
  other: number
}

export interface CountryMetric {
  countryCode: string
  country: string
  views: number
  percentage: number
}

export interface DashboardStats {
  totalVideos: number
  totalViews: number
  totalFollowers: number
  totalEngagements: number
  videosThisMonth: number
  viewsThisMonth: number
  followersThisMonth: number
  engagementsThisMonth: number
  growthRate: {
    videos: number
    views: number
    followers: number
    engagements: number
  }
  topPerformingVideo?: {
    id: ID
    title: string
    views: number
    thumbnail: string
  }
  platformBreakdown: PlatformMetrics[]
  recentActivity: ActivityItem[]
}

export interface ActivityItem {
  id: ID
  type: 'video_published' | 'new_follower' | 'milestone' | 'prayer_answered' | 'comment'
  message: string
  metadata?: Record<string, unknown>
  createdAt: Date
}

export interface AnalyticsSnapshot extends Timestamps {
  id: ID
  userId: ID
  period: 'daily' | 'weekly' | 'monthly'
  date: Date
  metrics: {
    totalVideos: number
    totalViews: number
    totalFollowers: number
    totalLikes: number
    totalComments: number
    totalShares: number
    aiGenerations: number
    storageUsedGB: number
  }
}
