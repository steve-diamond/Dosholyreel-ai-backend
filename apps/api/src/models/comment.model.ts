import mongoose, { type Document, Schema } from 'mongoose'

export interface IComment extends Document {
  postId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  parentId?: mongoose.Types.ObjectId
  content: string
  likesCount: number
  isDeleted: boolean
  createdAt: Date
  updatedAt: Date
}

const commentSchema = new Schema<IComment>(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'Comment' }, // nested replies
    content: { type: String, required: true, maxlength: 2000 },
    likesCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
)

commentSchema.index({ postId: 1, createdAt: -1 })
commentSchema.pre('find', function () {
  this.where({ isDeleted: false })
})

export default mongoose.model<IComment>('Comment', commentSchema)
