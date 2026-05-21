import mongoose, { type Document, Schema } from 'mongoose'

export interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId
  plan: 'free' | 'creator' | 'church' | 'enterprise'
  status: 'active' | 'inactive' | 'cancelled' | 'past_due' | 'trialing'
  provider: 'paystack' | 'flutterwave' | 'stripe'
  providerSubscriptionId: string
  providerCustomerId?: string
  currentPeriodStart: Date
  currentPeriodEnd: Date
  cancelledAt?: Date
  trialEnd?: Date
  metadata?: Record<string, unknown>
  createdAt: Date
  updatedAt: Date
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plan: { type: String, enum: ['free', 'creator', 'church', 'enterprise'], required: true },
    status: {
      type: String,
      enum: ['active', 'inactive', 'cancelled', 'past_due', 'trialing'],
      default: 'inactive',
    },
    provider: { type: String, enum: ['paystack', 'flutterwave', 'stripe'], required: true },
    providerSubscriptionId: { type: String, required: true, unique: true },
    providerCustomerId: String,
    currentPeriodStart: { type: Date, required: true },
    currentPeriodEnd: { type: Date, required: true },
    cancelledAt: Date,
    trialEnd: Date,
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
)

export default mongoose.model<ISubscription>('Subscription', subscriptionSchema)
