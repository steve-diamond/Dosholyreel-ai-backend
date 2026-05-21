import mongoose, { type Document, Schema } from 'mongoose'

export interface IPayment extends Document {
  userId: mongoose.Types.ObjectId
  subscriptionId?: mongoose.Types.ObjectId
  stripePaymentIntentId: string
  stripeCustomerId: string
  amount: number
  currency: string
  status: 'pending' | 'succeeded' | 'failed' | 'refunded' | 'cancelled'
  type: 'subscription' | 'one-time' | 'upgrade' | 'refund'
  description: string
  metadata?: Record<string, string>
  refundedAt?: Date
  refundAmount?: number
  refundReason?: string
  invoiceUrl?: string
  receiptUrl?: string
  createdAt: Date
  updatedAt: Date
}

const paymentSchema = new Schema<IPayment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subscriptionId: { type: Schema.Types.ObjectId, ref: 'Subscription', index: true },
    stripePaymentIntentId: { type: String, required: true, unique: true },
    stripeCustomerId: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true, default: 'usd', uppercase: true },
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
      index: true,
    },
    type: {
      type: String,
      enum: ['subscription', 'one-time', 'upgrade', 'refund'],
      required: true,
    },
    description: { type: String, required: true },
    metadata: { type: Map, of: String },
    refundedAt: Date,
    refundAmount: Number,
    refundReason: String,
    invoiceUrl: String,
    receiptUrl: String,
  },
  { timestamps: true }
)

paymentSchema.index({ userId: 1, createdAt: -1 })
paymentSchema.index({ status: 1, createdAt: -1 })

const Payment = mongoose.model<IPayment>('Payment', paymentSchema)
export default Payment
