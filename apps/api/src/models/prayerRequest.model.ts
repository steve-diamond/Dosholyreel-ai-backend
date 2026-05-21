import mongoose, { type Document, Schema } from 'mongoose'

export interface IPrayerRequest extends Document {
  userId: mongoose.Types.ObjectId
  churchId?: mongoose.Types.ObjectId
  title: string
  body: string
  isAnonymous: boolean
  visibility: 'public' | 'church' | 'private'
  status: 'open' | 'answered' | 'closed'
  prayerCount: number
  answeredAt?: Date
  answeredNote?: string
  tags: string[]
  isDeleted: boolean
  createdAt: Date
  updatedAt: Date
}

const prayerRequestSchema = new Schema<IPrayerRequest>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    churchId: { type: Schema.Types.ObjectId, ref: 'Church', index: true },
    title: { type: String, required: true, maxlength: 200, trim: true },
    body: { type: String, required: true, maxlength: 2000, trim: true },
    isAnonymous: { type: Boolean, default: false },
    visibility: { type: String, enum: ['public', 'church', 'private'], default: 'church' },
    status: { type: String, enum: ['open', 'answered', 'closed'], default: 'open' },
    prayerCount: { type: Number, default: 0 },
    answeredAt: Date,
    answeredNote: { type: String, maxlength: 1000 },
    tags: [{ type: String, trim: true, lowercase: true }],
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
)

prayerRequestSchema.index({ userId: 1, createdAt: -1 })
prayerRequestSchema.index({ churchId: 1, status: 1, createdAt: -1 })
prayerRequestSchema.index({ visibility: 1, status: 1, isDeleted: 1, createdAt: -1 })

prayerRequestSchema.pre('find', function () {
  this.where({ isDeleted: false })
})

const PrayerRequest = mongoose.model<IPrayerRequest>('PrayerRequest', prayerRequestSchema)
export default PrayerRequest
