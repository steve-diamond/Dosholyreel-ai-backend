// ====================================================
// Common / Shared Types
// ====================================================

export type ID = string

export interface Timestamps {
  createdAt: Date
  updatedAt: Date
}

export interface SoftDelete {
  deletedAt?: Date
  isDeleted: boolean
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: Pagination
}

export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data?: T
  errors?: Record<string, string[]>
  meta?: Record<string, unknown>
}

export interface ApiError {
  success: false
  message: string
  code: string
  statusCode: number
  errors?: Record<string, string[]>
}

export type Role = 'super_admin' | 'admin' | 'moderator' | 'pastor' | 'church_admin' | 'creator' | 'user'

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected' | 'suspended'

export type MediaType = 'image' | 'video' | 'audio' | 'document'

export interface MediaAsset {
  id: ID
  url: string
  publicId: string
  type: MediaType
  format: string
  size: number
  width?: number
  height?: number
  duration?: number
  thumbnailUrl?: string
  createdAt: Date
}

export interface GeoLocation {
  country: string
  countryCode: string
  state?: string
  city?: string
  timezone: string
}

export type Language = 'en' | 'fr' | 'pt' | 'es' | 'yo' | 'ha' | 'ig' | 'sw'

export type Currency = 'USD' | 'NGN' | 'GHS' | 'KES' | 'ZAR' | 'EUR' | 'GBP'

export interface QueryParams {
  page?: number
  limit?: number
  sort?: string
  order?: 'asc' | 'desc'
  search?: string
  filter?: Record<string, string>
}
