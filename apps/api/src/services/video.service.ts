import { Types } from 'mongoose'
import { Video } from '../models/video.model'
import { aiQueue, socialQueue } from '../queues'
import { AIService } from './ai.service'
import { NotFoundError, ForbiddenError } from '../middleware/error.middleware'
import { logger } from '../utils/logger'
import type { Role } from '@dosholyreel/types'

const aiService = new AIService()

interface QueueVideoParams {
  userId: string
  verse: {
    book: string
    chapter: number
    verse: number
    text: string
    reference: string
    translation?: string
  }
  template: string
  config?: {
    aspectRatio?: string
    voiceId?: string
    subtitles?: { enabled?: boolean; style?: string }
  }
  tone?: string
}

interface ListVideosParams {
  page: number
  limit: number
  status?: string
  template?: string
}

interface PublishParams {
  platforms: string[]
  scheduledAt?: Date
  caption?: string
  hashtags?: string[]
}

export class VideoService {
  async queueVideoGeneration(params: QueueVideoParams) {
    const { userId, verse, template, config, tone } = params

    // Create video document in pending state
    const video = new Video({
      userId,
      verse: {
        book: verse.book,
        chapter: verse.chapter,
        verse: verse.verse,
        text: verse.text,
        reference: verse.reference,
        translation: verse.translation ?? 'KJV',
      },
      template,
      status: 'pending',
      config: {
        aspectRatio: config?.aspectRatio ?? '9:16',
        voiceId: config?.voiceId,
        subtitles: {
          enabled: config?.subtitles?.enabled ?? true,
          style: config?.subtitles?.style ?? 'cinematic',
          language: 'en',
        },
        watermark: { enabled: true },
      },
    })

    await video.save()

    // Queue AI generation job
    await aiQueue.add(
      'generate-video-ai',
      {
        videoId: video._id.toString(),
        userId,
        verse,
        template,
        tone: tone ?? 'inspirational',
        config,
      },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
      }
    )

    logger.info(`Video generation queued: ${video._id} for user ${userId}`)
    return video
  }

  async listUserVideos(userId: string, params: ListVideosParams) {
    const { page, limit, status, template } = params
    const skip = (page - 1) * limit

    const filter: Record<string, unknown> = {
      userId,
      isDeleted: false,
    }
    if (status) filter['status'] = status
    if (template) filter['template'] = template

    const [videos, total] = await Promise.all([
      Video.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean(),
      Video.countDocuments(filter),
    ])

    return {
      videos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
      },
    }
  }

  async getVideoById(videoId: string, requestingUserId?: string) {
    if (!Types.ObjectId.isValid(videoId)) return null

    const video = await Video.findOne({ _id: videoId, isDeleted: false }).lean()
    if (!video) return null

    // Check visibility
    const ownerId = video.userId.toString()
    if (!video.isPublic && ownerId !== requestingUserId) return null

    return video
  }

  async updateVideo(videoId: string, userId: string, updates: Record<string, unknown>) {
    const video = await Video.findOne({ _id: videoId, isDeleted: false })
    if (!video) throw new NotFoundError('Video not found')
    if (video.userId.toString() !== userId) throw new ForbiddenError('Not authorized')

    const allowed = ['title', 'description', 'tags', 'isPublic']
    for (const key of allowed) {
      if (updates[key] !== undefined) {
        (video as unknown as Record<string, unknown>)[key] = updates[key]
      }
    }

    await video.save()
    return video
  }

  async deleteVideo(videoId: string, userId: string, userRole: Role) {
    const video = await Video.findOne({ _id: videoId, isDeleted: false })
    if (!video) throw new NotFoundError('Video not found')

    const isOwner = video.userId.toString() === userId
    const isAdmin = ['super_admin', 'admin'].includes(userRole)

    if (!isOwner && !isAdmin) throw new ForbiddenError('Not authorized')

    video.isDeleted = true
    video.deletedAt = new Date()
    await video.save()
  }

  async getVideoStatus(videoId: string, userId: string) {
    const video = await Video.findOne({ _id: videoId, isDeleted: false })
      .select('status aiContent file thumbnail userId')
      .lean()

    if (!video) throw new NotFoundError('Video not found')
    if (video.userId.toString() !== userId) throw new ForbiddenError('Not authorized')

    return {
      status: video.status,
      hasAIContent: !!video.aiContent?.devotionalScript,
      hasFile: !!video.file?.url,
      hasThumbnail: !!video.thumbnail?.url,
    }
  }

  async schedulePublication(videoId: string, userId: string, params: PublishParams) {
    const video = await Video.findOne({ _id: videoId, isDeleted: false })
    if (!video) throw new NotFoundError('Video not found')
    if (video.userId.toString() !== userId) throw new ForbiddenError('Not authorized')

    if (!video.file?.url) {
      throw new Error('Video must be rendered before publishing')
    }

    const delay = params.scheduledAt
      ? Math.max(0, params.scheduledAt.getTime() - Date.now())
      : 0

    await socialQueue.add(
      'publish-video',
      {
        videoId,
        userId,
        platforms: params.platforms,
        caption: params.caption ?? video.aiContent?.caption ?? '',
        hashtags: params.hashtags ?? video.aiContent?.hashtags ?? [],
        scheduledAt: params.scheduledAt?.toISOString(),
      },
      {
        delay,
        attempts: 3,
        backoff: { type: 'exponential', delay: 10000 },
      }
    )

    video.status = params.scheduledAt ? 'scheduled' : 'publishing'
    if (params.scheduledAt) video.scheduledAt = params.scheduledAt
    await video.save()

    return { videoId, status: video.status, scheduledAt: params.scheduledAt }
  }

  async regenerateAIContent(videoId: string, userId: string) {
    const video = await Video.findOne({ _id: videoId, isDeleted: false })
    if (!video) throw new NotFoundError('Video not found')
    if (video.userId.toString() !== userId) throw new ForbiddenError('Not authorized')

    video.status = 'ai_generating'
    await video.save()

    await aiQueue.add(
      'regenerate-ai-content',
      { videoId, userId, verse: video.verse, template: video.template },
      { attempts: 2 }
    )

    return video
  }
}
