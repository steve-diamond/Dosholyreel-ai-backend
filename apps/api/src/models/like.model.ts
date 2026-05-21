import mongoose, { type Document, Schema } from 'mongoose'

export interface ILike extends Document {
  userId: mongoose.Types.ObjectId
  targetId: mongoose.Types.ObjectId
  targetType: 'post' | 'video' | 'comment'
  createdAt: Date
}

const likeSchema = new Schema<ILike>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    targetType: {
      type: String,
      enum: ['post', 'video', 'comment'],
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

likeSchema.index({ userId: 1, targetId: 1, targetType: 1 }, { unique: true })
likeSchema.index({ targetId: 1, targetType: 1 })

const Like = mongoose.model<ILike>('Like', likeSchema)
export default Like
