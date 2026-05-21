import mongoose, { type Document, Schema } from 'mongoose'

export interface IPost extends Document {
  userId: mongoose.Types.ObjectId
  churchId?: mongoose.Types.ObjectId
  type: 'text' | 'image' | 'video' | 'scripture' | 'prayer' | 'testimony' | 'event'
  content: string
  media?: { url: string; type: 'image' | 'video'; thumbnail?: string }[]
  scriptureRef?: { reference: string; text: string; translation: string }
  tags: string[]
  visibility: 'public' | 'church' | 'private'
  likesCount: number
  commentsCount: number
  sharesCount: number
  isDeleted: boolean
  isPinned: boolean
  createdAt: Date
  updatedAt: Date
}

const postSchema = new Schema<IPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    churchId: { type: Schema.Types.ObjectId, ref: 'Church', index: true },
    type: {
      type: String,
      enum: ['text', 'image', 'video', 'scripture', 'prayer', 'testimony', 'event'],
      default: 'text',
    },
    content: { type: String, required: true, maxlength: 5000 },
    media: [
      {
        url: { type: String, required: true },
        type: { type: String, enum: ['image', 'video'] },
        thumbnail: String,
      },
    ],
    scriptureRef: {
      reference: String,
      text: String,
      translation: { type: String, default: 'NIV' },
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    visibility: { type: String, enum: ['public', 'church', 'private'], default: 'public' },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    sharesCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
  },
  { timestamps: true }
)

postSchema.index({ userId: 1, createdAt: -1 })
postSchema.index({ churchId: 1, createdAt: -1 })
postSchema.index({ visibility: 1, isDeleted: 1, createdAt: -1 })

postSchema.pre('find', function () {
  this.where({ isDeleted: false })
})

export default mongoose.model<IPost>('Post', postSchema)
