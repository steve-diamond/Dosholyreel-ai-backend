// ====================================================
// Church Model — MongoDB/Mongoose
// ====================================================

import mongoose, { type Document, Schema } from 'mongoose'

export interface IChurch extends Document {
  name: string
  slug: string
  description: string
  denomination: string
  foundedYear?: number
  size: string
  address: {
    street: string
    city: string
    state: string
    country: string
    postalCode?: string
    coordinates?: { lat: number; lng: number }
  }
  logo?: { url: string; publicId: string }
  coverImage?: { url: string; publicId: string }
  website?: string
  email: string
  phone?: string
  adminId: mongoose.Types.ObjectId
  pastors: mongoose.Types.ObjectId[]
  memberCount: number
  verificationStatus: string
  verificationDocuments: string[]
  isActive: boolean
  followersCount: number
  videosCount: number
  subscriptionTier: string
  socialLinks?: {
    youtube?: string
    facebook?: string
    instagram?: string
    website?: string
  }
  services: {
    dayOfWeek: number
    time: string
    type: string
    description?: string
  }[]
  isDeleted: boolean
  deletedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const churchSchema = new Schema<IChurch>(
  {
    name: { type: String, required: true, trim: true, maxlength: 200, index: 'text' },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, required: true, maxlength: 2000 },
    denomination: {
      type: String,
      enum: [
        'pentecostal', 'charismatic', 'baptist', 'methodist', 'presbyterian',
        'anglican', 'catholic', 'orthodox', 'evangelical', 'apostolic',
        'seventh_day_adventist', 'non_denominational', 'other',
      ],
      required: true,
      index: true,
    },
    foundedYear: Number,
    size: {
      type: String,
      enum: ['small', 'medium', 'large', 'mega'],
      default: 'medium',
      index: true,
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true, index: true },
      state: { type: String, required: true },
      country: { type: String, required: true, index: true },
      postalCode: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    logo: { url: String, publicId: String },
    coverImage: { url: String, publicId: String },
    website: String,
    email: { type: String, required: true, lowercase: true },
    phone: String,
    adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    pastors: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    memberCount: { type: Number, default: 0, min: 0 },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected', 'suspended'],
      default: 'unverified',
      index: true,
    },
    verificationDocuments: [String],
    isActive: { type: Boolean, default: true, index: true },
    followersCount: { type: Number, default: 0, min: 0 },
    videosCount: { type: Number, default: 0, min: 0 },
    subscriptionTier: {
      type: String,
      enum: ['free', 'starter', 'pro', 'church', 'enterprise'],
      default: 'free',
    },
    socialLinks: {
      youtube: String,
      facebook: String,
      instagram: String,
      website: String,
    },
    services: [
      {
        dayOfWeek: { type: Number, min: 0, max: 6 },
        time: String,
        type: {
          type: String,
          enum: ['sunday_service', 'midweek', 'prayer', 'youth', 'special'],
        },
        description: String,
      },
    ],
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
churchSchema.index({ name: 'text', description: 'text' })
churchSchema.index({ 'address.country': 1, 'address.city': 1 })
churchSchema.index({ denomination: 1, verificationStatus: 1 })
churchSchema.index({ createdAt: -1 })

export const Church = mongoose.model<IChurch>('Church', churchSchema)
