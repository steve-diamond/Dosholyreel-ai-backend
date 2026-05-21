import { Request, Response, NextFunction } from 'express'
import { VideoService } from '../services/video.service'
import { NotFoundError, ForbiddenError } from '../middleware/error.middleware'
import { logger } from '../utils/logger'

const videoService = new VideoService()

export const generateVideo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId
    const { verse, template, config, tone } = req.body

    const video = await videoService.queueVideoGeneration({
      userId,
      verse,
      template,
      config,
      tone,
    })

    res.status(202).json({
      success: true,
      message: 'Video generation queued',
      data: {
        videoId: video._id,
        status: video.status,
        estimatedTime: '2-5 minutes',
      },
    })
  } catch (err) {
    next(err)
  }
}

export const listVideos = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId
    const { page = 1, limit = 20, status, template } = req.query

    const result = await videoService.listUserVideos(userId, {
      page: Number(page),
      limit: Math.min(Number(limit), 100),
      status: status as string | undefined,
      template: template as string | undefined,
    })

    res.json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

export const getVideo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const videoId = req.params.videoId as string
    const requestingUserId = req.user?.userId

    const video = await videoService.getVideoById(videoId, requestingUserId)
    if (!video) throw new NotFoundError('Video not found')

    res.json({ success: true, data: video })
  } catch (err) {
    next(err)
  }
}

export const updateVideo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const videoId = req.params.videoId as string
    const userId = req.user!.userId
    const updates = req.body

    const video = await videoService.updateVideo(videoId, userId, updates)
    res.json({ success: true, data: video })
  } catch (err) {
    next(err)
  }
}

export const deleteVideo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const videoId = req.params.videoId as string
    const userId = req.user!.userId
    const userRole = req.user!.role

    await videoService.deleteVideo(videoId, userId, userRole)
    res.json({ success: true, message: 'Video deleted' })
  } catch (err) {
    next(err)
  }
}

export const getVideoStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const videoId = req.params.videoId as string
    const userId = req.user!.userId

    const status = await videoService.getVideoStatus(videoId, userId)
    res.json({ success: true, data: status })
  } catch (err) {
    next(err)
  }
}

export const publishVideo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const videoId = req.params.videoId as string
    const userId = req.user!.userId
    const { platforms, scheduledAt, caption, hashtags } = req.body

    const result = await videoService.schedulePublication(videoId, userId, {
      platforms,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      caption,
      hashtags,
    })

    res.status(202).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

export const regenerateAI = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const videoId = req.params.videoId as string
    const userId = req.user!.userId

    const video = await videoService.regenerateAIContent(videoId, userId)
    res.status(202).json({ success: true, data: video, message: 'AI content regeneration queued' })
  } catch (err) {
    next(err)
  }
}
