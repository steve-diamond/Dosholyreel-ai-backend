// ====================================================
// Community Types
// ====================================================

import type { ID, Timestamps, SoftDelete, MediaAsset } from './common.types'

export type PostType = 'text' | 'image' | 'video' | 'link' | 'verse' | 'prayer_request' | 'testimony' | 'event'
export type PostVisibility = 'public' | 'followers' | 'church' | 'private'

export interface Post extends Timestamps, SoftDelete {
  id: ID
  authorId: ID
  churchId?: ID
  type: PostType
  content: string
  mediaAssets?: MediaAsset[]
  verse?: {
    reference: string
    text: string
    translation: string
  }
  visibility: PostVisibility
  likesCount: number
  commentsCount: number
  sharesCount: number
  isLiked?: boolean // computed per user
  isPinned: boolean
  isFeatured: boolean
  tags: string[]
  reportCount: number
}

export interface Comment extends Timestamps, SoftDelete {
  id: ID
  postId: ID
  authorId: ID
  parentCommentId?: ID
  content: string
  likesCount: number
  repliesCount: number
  isLiked?: boolean
  reportCount: number
}

export interface Like extends Timestamps {
  id: ID
  userId: ID
  targetId: ID
  targetType: 'post' | 'comment' | 'video' | 'prayer'
}

export interface Follow extends Timestamps {
  id: ID
  followerId: ID
  followingId: ID
  followingType: 'user' | 'church'
}

export interface PrayerRequest extends Timestamps, SoftDelete {
  id: ID
  authorId: ID
  churchId?: ID
  title: string
  content: string
  category: PrayerCategory
  isAnonymous: boolean
  isAnswered: boolean
  answeredAt?: Date
  answeredNote?: string
  prayerCount: number
  visibility: PostVisibility
  tags: string[]
}

export type PrayerCategory =
  | 'health'
  | 'financial'
  | 'family'
  | 'spiritual_growth'
  | 'salvation'
  | 'relationships'
  | 'career'
  | 'ministry'
  | 'protection'
  | 'thanksgiving'
  | 'other'

export interface Testimony extends Timestamps, SoftDelete {
  id: ID
  authorId: ID
  churchId?: ID
  title: string
  content: string
  category: string
  mediaAssets?: MediaAsset[]
  isAnonymous: boolean
  isFeatured: boolean
  likesCount: number
  visibility: PostVisibility
}

export interface Event extends Timestamps, SoftDelete {
  id: ID
  organizerId: ID
  churchId?: ID
  title: string
  description: string
  bannerImage?: MediaAsset
  type: 'conference' | 'crusade' | 'revival' | 'concert' | 'youth_camp' | 'online' | 'other'
  startDate: Date
  endDate: Date
  timezone: string
  venue?: {
    name: string
    address: string
    city: string
    country: string
    coordinates?: { lat: number; lng: number }
    isOnline: boolean
    onlineUrl?: string
  }
  isOnline: boolean
  capacity?: number
  registrationUrl?: string
  isFree: boolean
  ticketPrice?: number
  currency?: string
  attendeesCount: number
  visibility: PostVisibility
  tags: string[]
}

export interface CollaborationRequest extends Timestamps {
  id: ID
  requesterId: ID
  targetId: ID
  targetType: 'user' | 'church'
  message: string
  type: 'video_collab' | 'event_collab' | 'ministry_partnership' | 'guest_speaking'
  status: 'pending' | 'accepted' | 'declined'
  respondedAt?: Date
}
