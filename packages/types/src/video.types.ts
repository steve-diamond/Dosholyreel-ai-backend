// ====================================================
// Video Types
// ====================================================

import type { ID, Timestamps, SoftDelete, MediaAsset } from './common.types'

export type VideoStatus =
  | 'draft'
  | 'script_generated'
  | 'voice_generated'
  | 'rendering'
  | 'rendered'
  | 'uploading'
  | 'published'
  | 'scheduled'
  | 'failed'
  | 'deleted'

export type VideoTemplate =
  | 'worship'
  | 'prayer'
  | 'youth_reel'
  | 'african_church'
  | 'minimalist'
  | 'viral_reel'
  | 'sermon_clip'
  | 'testimony'

export type VideoAspectRatio = '9:16' | '16:9' | '1:1' | '4:5'

export interface BibleVerse {
  book: string
  chapter: number
  verse: number
  text: string
  reference: string // e.g. "John 3:16"
  translation: 'KJV' | 'NIV' | 'ESV' | 'NLT' | 'NKJV'
}

export interface VideoGenerationConfig {
  verse: BibleVerse
  template: VideoTemplate
  aspectRatio: VideoAspectRatio
  voiceId: string
  musicTrack?: string
  colorScheme?: string
  includeSubtitles: boolean
  includeCTA: boolean
  ctaText?: string
  watermark?: boolean
  duration?: number // seconds
}

export interface AIGeneratedContent {
  devotionalScript: string
  caption: string
  hashtags: string[]
  thumbnailPrompt: string
  voiceoverText: string
  titleSuggestions: string[]
}

export interface VideoRenderJob {
  id: ID
  videoId: ID
  userId: ID
  config: VideoGenerationConfig
  aiContent: AIGeneratedContent
  status: 'queued' | 'processing' | 'completed' | 'failed'
  progress: number
  errorMessage?: string
  startedAt?: Date
  completedAt?: Date
  outputUrl?: string
  thumbnailUrl?: string
  fileSize?: number
  duration?: number
  createdAt: Date
}

export interface Video extends Timestamps, SoftDelete {
  id: ID
  userId: ID
  churchId?: ID
  title: string
  description: string
  verse: BibleVerse
  template: VideoTemplate
  status: VideoStatus
  aiContent?: AIGeneratedContent
  config: VideoGenerationConfig
  renderJobId?: ID
  file?: MediaAsset
  thumbnail?: MediaAsset
  audio?: MediaAsset
  subtitlesUrl?: string
  duration?: number
  aspectRatio: VideoAspectRatio
  isPublic: boolean
  scheduledAt?: Date
  publishedAt?: Date
  platforms: VideoPublication[]
  viewCount: number
  likeCount: number
  shareCount: number
  commentCount: number
  tags: string[]
}

export interface VideoPublication {
  platform: 'youtube' | 'instagram' | 'facebook' | 'tiktok' | 'twitter' | 'snapchat'
  platformVideoId?: string
  platformUrl?: string
  status: 'pending' | 'publishing' | 'published' | 'failed'
  scheduledAt?: Date
  publishedAt?: Date
  errorMessage?: string
  views?: number
  likes?: number
  comments?: number
  shares?: number
  lastSyncedAt?: Date
}

export interface VideoTemplate_Model extends Timestamps {
  id: ID
  name: string
  type: VideoTemplate
  description: string
  previewUrl: string
  thumbnailUrl: string
  config: Partial<VideoGenerationConfig>
  isPremium: boolean
  usageCount: number
  isActive: boolean
  createdBy: ID
}
