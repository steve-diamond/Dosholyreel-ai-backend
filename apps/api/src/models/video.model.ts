// ====================================================
// Video Model — MongoDB/Mongoose
// ====================================================

import mongoose, { type Document, Schema } from 'mongoose'

export interface IVideo extends Document {
  userId: mongoose.Types.ObjectId
  churchId?: mongoose.Types.ObjectId
  title: string
  description: string
  verse: {
    book: string
    chapter: number
    verse: number
    text: string
    reference: string
    translation: string
  }
  template: string
  status: string
  aiContent?: {
    devotionalScript: string
    caption: string
    hashtags: string[]
    thumbnailPrompt: string
    voiceoverText: string
    titleSuggestions: string[]
  }
  config: {
    aspectRatio: string
    voiceId: string
    musicTrack?: string
    colorScheme?: string
    includeSubtitles: boolean
    includeCTA: boolean
    ctaText?: string
    watermark?: boolean
    duration?: number
  }
  renderJobId?: mongoose.Types.ObjectId
  file?: { url: string; publicId: string; size: number; format: string }
  thumbnail?: { url: string; publicId: string }
  audio?: { url: string; publicId: string; duration: number }
  subtitlesUrl?: string
  duration?: number
  aspectRatio: string
  isPublic: boolean
  scheduledAt?: Date
  publishedAt?: Date
  platforms: {
    platform: string
    platformVideoId?: string
    platformUrl?: string
    status: string
    scheduledAt?: Date
    publishedAt?: Date
    errorMessage?: string
    views?: number
    likes?: number
    comments?: number
    shares?: number
    lastSyncedAt?: Date
  }[]
  viewCount: number
  likeCount: number
  shareCount: number
  commentCount: number
  tags: string[]
  isDeleted: boolean
  deletedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const videoSchema = new Schema<IVideo>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    churchId: { type: Schema.Types.ObjectId, ref: 'Church', index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000 },
    verse: {
      book: { type: String, required: true },
      chapter: { type: Number, required: true },
      verse: { type: Number, required: true },
      text: { type: String, required: true },
      reference: { type: String, required: true, index: true },
      translation: { type: String, default: 'KJV' },
    },
    template: {
      type: String,
      enum: ['worship', 'prayer', 'youth_reel', 'african_church', 'minimalist', 'viral_reel', 'sermon_clip', 'testimony'],
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'script_generated', 'voice_generated', 'rendering', 'rendered', 'uploading', 'published', 'scheduled', 'failed', 'deleted'],
      default: 'draft',
      index: true,
    },
    aiContent: {
      devotionalScript: String,
      caption: String,
      hashtags: [String],
      thumbnailPrompt: String,
      voiceoverText: String,
      titleSuggestions: [String],
    },
    config: {
      aspectRatio: { type: String, enum: ['9:16', '16:9', '1:1', '4:5'], default: '9:16' },
      voiceId: String,
      musicTrack: String,
      colorScheme: String,
      includeSubtitles: { type: Boolean, default: true },
      includeCTA: { type: Boolean, default: true },
      ctaText: String,
      watermark: { type: Boolean, default: false },
      duration: Number,
    },
    renderJobId: { type: Schema.Types.ObjectId, ref: 'RenderJob' },
    file: {
      url: String,
      publicId: String,
      size: Number,
      format: String,
    },
    thumbnail: { url: String, publicId: String },
    audio: { url: String, publicId: String, duration: Number },
    subtitlesUrl: String,
    duration: Number,
    aspectRatio: { type: String, default: '9:16' },
    isPublic: { type: Boolean, default: true },
    scheduledAt: { type: Date, index: true },
    publishedAt: Date,
    platforms: [
      {
        platform: {
          type: String,
          enum: ['youtube', 'instagram', 'facebook', 'tiktok', 'twitter', 'snapchat'],
        },
        platformVideoId: String,
        platformUrl: String,
        status: {
          type: String,
          enum: ['pending', 'publishing', 'published', 'failed'],
          default: 'pending',
        },
        scheduledAt: Date,
        publishedAt: Date,
        errorMessage: String,
        views: { type: Number, default: 0 },
        likes: { type: Number, default: 0 },
        comments: { type: Number, default: 0 },
        shares: { type: Number, default: 0 },
        lastSyncedAt: Date,
      },
    ],
    viewCount: { type: Number, default: 0, min: 0 },
    likeCount: { type: Number, default: 0, min: 0 },
    shareCount: { type: Number, default: 0, min: 0 },
    commentCount: { type: Number, default: 0, min: 0 },
    tags: { type: [String], index: true },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

// ============ INDEXES ============
videoSchema.index({ userId: 1, status: 1 })
videoSchema.index({ userId: 1, createdAt: -1 })
videoSchema.index({ status: 1, scheduledAt: 1 })
videoSchema.index({ tags: 1 })
videoSchema.index({ isPublic: 1, publishedAt: -1 })
videoSchema.index({ title: 'text', description: 'text' })

export const Video = mongoose.model<IVideo>('Video', videoSchema)
