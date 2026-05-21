import mongoose, { type Document, Schema } from 'mongoose'

export interface ITestimony extends Document {
  userId: mongoose.Types.ObjectId
  churchId?: mongoose.Types.ObjectId
  title: string
  body: string
  category: 'healing' | 'provision' | 'salvation' | 'restoration' | 'protection' | 'other'
  isAnonymous: boolean
  visibility: 'public' | 'church' | 'private'
  mediaUrl?: string
  likesCount: number
  commentsCount: number
  isDeleted: boolean
  isFeatured: boolean
  createdAt: Date
  updatedAt: Date
}

const testimonySchema = new Schema<ITestimony>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    churchId: { type: Schema.Types.ObjectId, ref: 'Church', index: true },
    title: { type: String, required: true, maxlength: 200, trim: true },
    body: { type: String, required: true, maxlength: 5000, trim: true },
    category: {
      type: String,
      enum: ['healing', 'provision', 'salvation', 'restoration', 'protection', 'other'],
      default: 'other',
    },
    isAnonymous: { type: Boolean, default: false },
    visibility: { type: String, enum: ['public', 'church', 'private'], default: 'public' },
    mediaUrl: String,
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
)

testimonySchema.index({ userId: 1, createdAt: -1 })
testimonySchema.index({ churchId: 1, visibility: 1, isDeleted: 1, createdAt: -1 })
testimonySchema.index({ visibility: 1, isFeatured: 1, isDeleted: 1, createdAt: -1 })

testimonySchema.pre('find', function () {
  this.where({ isDeleted: false })
})

const Testimony = mongoose.model<ITestimony>('Testimony', testimonySchema)
export default Testimony
