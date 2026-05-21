// ====================================================
// Billing & Subscription Types
// ====================================================

import type { ID, Timestamps, Currency } from './common.types'
import type { SubscriptionTier } from './user.types'

export type PaymentProvider = 'paystack' | 'flutterwave' | 'stripe'
export type PaymentStatus = 'pending' | 'processing' | 'successful' | 'failed' | 'refunded' | 'cancelled'
export type SubscriptionStatus = 'active' | 'inactive' | 'trialing' | 'past_due' | 'cancelled' | 'paused'
export type BillingInterval = 'monthly' | 'yearly'

export interface SubscriptionPlan {
  id: ID
  name: string
  tier: SubscriptionTier
  description: string
  price: {
    monthly: number
    yearly: number
  }
  currency: Currency
  features: PlanFeature[]
  limits: PlanLimits
  isActive: boolean
  isPopular?: boolean
  createdAt: Date
}

export interface PlanFeature {
  name: string
  included: boolean
  limit?: number
  description?: string
}

export interface PlanLimits {
  videosPerMonth: number
  aiGenerationsPerMonth: number
  connectedPlatforms: number
  storageGB: number
  teamMembers: number
  scheduledPosts: number
  analyticsRetentionDays: number
}

export interface Subscription extends Timestamps {
  id: ID
  userId: ID
  planId: ID
  tier: SubscriptionTier
  status: SubscriptionStatus
  interval: BillingInterval
  currentPeriodStart: Date
  currentPeriodEnd: Date
  trialStart?: Date
  trialEnd?: Date
  cancelledAt?: Date
  cancelAtPeriodEnd: boolean
  provider: PaymentProvider
  providerSubscriptionId?: string
  providerCustomerId?: string
  price: number
  currency: Currency
}

export interface Payment extends Timestamps {
  id: ID
  userId: ID
  subscriptionId?: ID
  provider: PaymentProvider
  providerTransactionId: string
  providerReference?: string
  amount: number
  currency: Currency
  status: PaymentStatus
  description: string
  metadata?: Record<string, unknown>
  failureReason?: string
  refundedAmount?: number
  refundedAt?: Date
  webhookProcessed: boolean
}

export interface UsageRecord extends Timestamps {
  id: ID
  userId: ID
  subscriptionId: ID
  period: string // YYYY-MM
  videosGenerated: number
  aiGenerations: number
  storageUsedGB: number
  scheduledPosts: number
}

export interface Invoice extends Timestamps {
  id: ID
  userId: ID
  subscriptionId: ID
  paymentId?: ID
  invoiceNumber: string
  amount: number
  currency: Currency
  status: 'draft' | 'open' | 'paid' | 'void'
  dueDate: Date
  paidAt?: Date
  downloadUrl?: string
  lineItems: InvoiceLineItem[]
}

export interface InvoiceLineItem {
  description: string
  quantity: number
  unitPrice: number
  total: number
}
