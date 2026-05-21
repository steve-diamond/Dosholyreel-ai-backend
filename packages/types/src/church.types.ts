// ====================================================
// Church Types
// ====================================================

import type { ID, VerificationStatus, GeoLocation, Timestamps, SoftDelete, MediaAsset } from './common.types'

export type DenominationType =
  | 'pentecostal'
  | 'charismatic'
  | 'baptist'
  | 'methodist'
  | 'presbyterian'
  | 'anglican'
  | 'catholic'
  | 'orthodox'
  | 'evangelical'
  | 'apostolic'
  | 'seventh_day_adventist'
  | 'non_denominational'
  | 'other'

export type ChurchSize = 'small' | 'medium' | 'large' | 'mega'

export interface ChurchAddress {
  street: string
  city: string
  state: string
  country: string
  postalCode?: string
  coordinates?: {
    lat: number
    lng: number
  }
}

export interface ChurchServiceSchedule {
  dayOfWeek: number // 0 = Sunday
  time: string
  type: 'sunday_service' | 'midweek' | 'prayer' | 'youth' | 'special'
  description?: string
}

export interface Church extends Timestamps, SoftDelete {
  id: ID
  name: string
  slug: string
  description: string
  denomination: DenominationType
  foundedYear?: number
  size: ChurchSize
  address: ChurchAddress
  location: GeoLocation
  logo?: MediaAsset
  coverImage?: MediaAsset
  website?: string
  email: string
  phone?: string
  adminId: ID
  pastors: ID[]
  memberCount: number
  verificationStatus: VerificationStatus
  verificationDocuments?: MediaAsset[]
  verificationNotes?: string
  isActive: boolean
  services: ChurchServiceSchedule[]
  socialLinks?: {
    youtube?: string
    facebook?: string
    instagram?: string
    website?: string
  }
  followersCount: number
  videosCount: number
  subscriptionTier?: string
}

export interface ChurchVerificationRequest extends Timestamps {
  id: ID
  churchId: ID
  submittedBy: ID
  documents: MediaAsset[]
  registrationNumber?: string
  notes?: string
  status: VerificationStatus
  reviewedBy?: ID
  reviewNotes?: string
  reviewedAt?: Date
}

export interface Ministry extends Timestamps {
  id: ID
  name: string
  description: string
  churchId: ID
  leaderId: ID
  type: 'youth' | 'women' | 'men' | 'children' | 'worship' | 'prayer' | 'evangelism' | 'other'
  membersCount: number
  isActive: boolean
}
