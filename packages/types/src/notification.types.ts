// ====================================================
// Notification Types
// ====================================================

import type { ID, Timestamps } from './common.types'

export type NotificationType =
  | 'new_follower'
  | 'video_published'
  | 'video_render_complete'
  | 'video_render_failed'
  | 'video_published_social'
  | 'new_comment'
  | 'new_like'
  | 'prayer_response'
  | 'church_verified'
  | 'pastor_verified'
  | 'new_message'
  | 'collab_request'
  | 'collab_accepted'
  | 'subscription_renewed'
  | 'subscription_expiring'
  | 'payment_failed'
  | 'milestone_reached'
  | 'system_alert'
  | 'admin_message'

export interface Notification extends Timestamps {
  id: ID
  userId: ID
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  readAt?: Date
  actionUrl?: string
  data?: Record<string, unknown>
  sender?: {
    id: ID
    displayName: string
    avatarUrl?: string
  }
}

export interface PushNotificationPayload {
  title: string
  body: string
  icon?: string
  badge?: string
  image?: string
  actionUrl?: string
  data?: Record<string, unknown>
}

export interface EmailNotificationPayload {
  to: string
  subject: string
  template: string
  variables: Record<string, unknown>
}

export interface NotificationPreference extends Timestamps {
  id: ID
  userId: ID
  type: NotificationType
  email: boolean
  push: boolean
  inApp: boolean
}
