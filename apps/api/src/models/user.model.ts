// ====================================================
// User Model — MongoDB/Mongoose
// ====================================================

import mongoose, { type Document, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IUser extends Document {
  email: string
  username: string
  passwordHash?: string
  firstName: string
  lastName: string
  displayName: string
  role: string
  avatar?: {
    url: string
    publicId: string
  }
  coverImage?: {
    url: string
    publicId: string
  }
  profile: {
    bio?: string
    website?: string
    denomination?: string
    ministry?: string
    specialties: string[]
    yearsInMinistry?: number
    socialLinks?: {
      youtube?: string
      instagram?: string
      facebook?: string
      tiktok?: string
      twitter?: string
    }
    location?: {
      country: string
      countryCode: string
      state?: string
      city?: string
      timezone: string
    }
  }
  preferences: {
    language: string
    theme: string
    timezone: string
    autoPostEnabled: boolean
    notifications: {
      email: boolean
      push: boolean
      sms: boolean
      inApp: boolean
    }
  }
  auth: {
    providers: {
      provider: string
      providerId: string
    }[]
    mfaEnabled: boolean
    mfaSecret?: string
    mfaBackupCodes: string[]
    emailVerified: boolean
    emailVerifyToken?: string
    emailVerifyExpires?: Date
    passwordResetToken?: string
    passwordResetExpires?: Date
    refreshTokens: {
      token: string
      expiresAt: Date
      deviceInfo?: string
      createdAt: Date
    }[]
  }
  verificationStatus: string
  verificationDocuments: string[]
  churchId?: mongoose.Types.ObjectId
  subscriptionTier: string
  followersCount: number
  followingCount: number
  videosCount: number
  isActive: boolean
  isBanned: boolean
  bannedReason?: string
  lastLoginAt?: Date
  lastLoginIp?: string
  isDeleted: boolean
  deletedAt?: Date
  createdAt: Date
  updatedAt: Date

  // Methods
  comparePassword(password: string): Promise<boolean>
  getPublicProfile(): Partial<IUser>
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/,
      index: true,
    },
    passwordHash: { type: String, select: false },
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    displayName: { type: String, trim: true, maxlength: 100 },
    role: {
      type: String,
      enum: ['super_admin', 'admin', 'moderator', 'pastor', 'church_admin', 'creator', 'user'],
      default: 'user',
      index: true,
    },
    avatar: {
      url: String,
      publicId: String,
    },
    coverImage: {
      url: String,
      publicId: String,
    },
    profile: {
      bio: { type: String, maxlength: 500 },
      website: String,
      denomination: String,
      ministry: String,
      specialties: [String],
      yearsInMinistry: Number,
      socialLinks: {
        youtube: String,
        instagram: String,
        facebook: String,
        tiktok: String,
        twitter: String,
      },
      location: {
        country: String,
        countryCode: String,
        state: String,
        city: String,
        timezone: String,
      },
    },
    preferences: {
      language: { type: String, default: 'en' },
      theme: { type: String, enum: ['dark', 'light', 'system'], default: 'dark' },
      timezone: { type: String, default: 'UTC' },
      autoPostEnabled: { type: Boolean, default: false },
      notifications: {
        email: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
        sms: { type: Boolean, default: false },
        inApp: { type: Boolean, default: true },
      },
    },
    auth: {
      providers: [
        {
          provider: String,
          providerId: String,
        },
      ],
      mfaEnabled: { type: Boolean, default: false },
      mfaSecret: { type: String, select: false },
      mfaBackupCodes: { type: [String], select: false },
      emailVerified: { type: Boolean, default: false },
      emailVerifyToken: { type: String, select: false },
      emailVerifyExpires: { type: Date, select: false },
      passwordResetToken: { type: String, select: false },
      passwordResetExpires: { type: Date, select: false },
      refreshTokens: {
        type: [
          {
            token: { type: String, select: false },
            expiresAt: Date,
            deviceInfo: String,
            createdAt: { type: Date, default: Date.now },
          },
        ],
        select: false,
      },
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected', 'suspended'],
      default: 'unverified',
      index: true,
    },
    verificationDocuments: [String],
    churchId: { type: Schema.Types.ObjectId, ref: 'Church', index: true },
    subscriptionTier: {
      type: String,
      enum: ['free', 'starter', 'pro', 'church', 'enterprise'],
      default: 'free',
    },
    followersCount: { type: Number, default: 0, min: 0 },
    followingCount: { type: Number, default: 0, min: 0 },
    videosCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
    isBanned: { type: Boolean, default: false },
    bannedReason: String,
    lastLoginAt: Date,
    lastLoginIp: String,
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
userSchema.index({ email: 1, isDeleted: 1 })
userSchema.index({ role: 1, isActive: 1 })
userSchema.index({ verificationStatus: 1, role: 1 })
userSchema.index({ createdAt: -1 })
userSchema.index({ 'profile.location.country': 1 })

// ============ VIRTUALS ============
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`
})

// ============ PRE-SAVE HOOKS ============
userSchema.pre('save', function (next) {
  if (!this.displayName) {
    this.displayName = `${this.firstName} ${this.lastName}`
  }
  next()
})

// ============ METHODS ============
userSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  if (!this.passwordHash) return false
  return bcrypt.compare(password, this.passwordHash)
}

userSchema.methods.getPublicProfile = function () {
  const obj = this.toObject()
  delete obj.passwordHash
  delete obj.auth
  return obj
}

// ============ STATIC METHODS ============
userSchema.statics.hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 12)
}

export const User = mongoose.model<IUser>('User', userSchema)
