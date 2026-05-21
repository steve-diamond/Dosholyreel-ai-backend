import mongoose, { type Document, Schema } from 'mongoose'

export interface IEvent extends Document {
  organizerId: mongoose.Types.ObjectId
  churchId?: mongoose.Types.ObjectId
  title: string
  description: string
  category: 'worship' | 'conference' | 'prayer' | 'bible-study' | 'outreach' | 'youth' | 'other'
  startDate: Date
  endDate: Date
  timezone: string
  location?: {
    type: 'physical' | 'online' | 'hybrid'
    address?: string
    city?: string
    state?: string
    country?: string
    coordinates?: { lat: number; lng: number }
    streamUrl?: string
    meetingId?: string
  }
  coverImage?: string
  maxAttendees?: number
  attendeesCount: number
  rsvpCount: number
  registrationUrl?: string
  isFree: boolean
  ticketPrice?: number
  visibility: 'public' | 'church' | 'private'
  status: 'draft' | 'published' | 'cancelled' | 'completed'
  isDeleted: boolean
  createdAt: Date
  updatedAt: Date
}

const eventSchema = new Schema<IEvent>(
  {
    organizerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    churchId: { type: Schema.Types.ObjectId, ref: 'Church', index: true },
    title: { type: String, required: true, maxlength: 200, trim: true },
    description: { type: String, required: true, maxlength: 5000, trim: true },
    category: {
      type: String,
      enum: ['worship', 'conference', 'prayer', 'bible-study', 'outreach', 'youth', 'other'],
      default: 'other',
    },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true },
    timezone: { type: String, required: true, default: 'UTC' },
    location: {
      type: { type: String, enum: ['physical', 'online', 'hybrid'], default: 'physical' },
      address: String,
      city: String,
      state: String,
      country: String,
      coordinates: { lat: Number, lng: Number },
      streamUrl: String,
      meetingId: String,
    },
    coverImage: String,
    maxAttendees: Number,
    attendeesCount: { type: Number, default: 0 },
    rsvpCount: { type: Number, default: 0 },
    registrationUrl: String,
    isFree: { type: Boolean, default: true },
    ticketPrice: { type: Number, min: 0 },
    visibility: { type: String, enum: ['public', 'church', 'private'], default: 'public' },
    status: { type: String, enum: ['draft', 'published', 'cancelled', 'completed'], default: 'draft' },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
)

eventSchema.index({ startDate: 1, status: 1, visibility: 1, isDeleted: 1 })
eventSchema.index({ organizerId: 1, createdAt: -1 })
eventSchema.index({ churchId: 1, startDate: 1, status: 1 })

eventSchema.pre('find', function () {
  this.where({ isDeleted: false })
})

const Event = mongoose.model<IEvent>('Event', eventSchema)
export default Event
