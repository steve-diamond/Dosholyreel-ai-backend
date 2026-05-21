import mongoose, { type Document, Schema } from 'mongoose'

export interface ISocialAccount extends Document {
  userId: mongoose.Types.ObjectId
  platform: 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitter'
  platformUserId: string
  platformUsername: string
  displayName: string
  profileImageUrl?: string
  accessToken: string
  refreshToken?: string
  tokenExpiresAt?: Date
  scope: string[]
  isActive: boolean
  followerCount?: number
  channelId?: string
  pageId?: string
  lastSyncedAt?: Date
  publishSettings: {
    autoPublish: boolean
    defaultPrivacy: 'public' | 'unlisted' | 'private'
    defaultHashtags: string[]
    crossPost: boolean
  }
  createdAt: Date
  updatedAt: Date
}

const socialAccountSchema = new Schema<ISocialAccount>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    platform: {
      type: String,
      enum: ['youtube', 'instagram', 'tiktok', 'facebook', 'twitter'],
      required: true,
    },
    platformUserId: { type: String, required: true },
    platformUsername: { type: String, required: true, trim: true },
    displayName: { type: String, required: true, trim: true },
    profileImageUrl: String,
    // Tokens stored encrypted at rest via application-level encryption
    accessToken: { type: String, required: true },
    refreshToken: String,
    tokenExpiresAt: Date,
    scope: [{ type: String }],
    isActive: { type: Boolean, default: true, index: true },
    followerCount: Number,
    channelId: String,
    pageId: String,
    lastSyncedAt: Date,
    publishSettings: {
      autoPublish: { type: Boolean, default: false },
      defaultPrivacy: { type: String, enum: ['public', 'unlisted', 'private'], default: 'public' },
      defaultHashtags: [{ type: String, trim: true }],
      crossPost: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
)

socialAccountSchema.index({ userId: 1, platform: 1 }, { unique: true })
socialAccountSchema.index({ platform: 1, platformUserId: 1 }, { unique: true })

const SocialAccount = mongoose.model<ISocialAccount>('SocialAccount', socialAccountSchema)
export default SocialAccount
