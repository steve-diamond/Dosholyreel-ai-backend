import mongoose, { type Document, Schema } from 'mongoose'

export interface IFollow extends Document {
  followerId: mongoose.Types.ObjectId
  followingId: mongoose.Types.ObjectId
  followingType: 'user' | 'church'
  status: 'active' | 'blocked'
  createdAt: Date
}

const followSchema = new Schema<IFollow>(
  {
    followerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    followingId: { type: Schema.Types.ObjectId, required: true, index: true },
    followingType: {
      type: String,
      enum: ['user', 'church'],
      required: true,
    },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

followSchema.index({ followerId: 1, followingId: 1, followingType: 1 }, { unique: true })
followSchema.index({ followingId: 1, followingType: 1, status: 1 })

const Follow = mongoose.model<IFollow>('Follow', followSchema)
export default Follow
