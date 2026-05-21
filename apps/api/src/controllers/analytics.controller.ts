import type { Request, Response, NextFunction } from 'express'
import { Video } from '../models/video.model'
import { User } from '../models/user.model'

export const getDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId
    const [totalVideos, publishedVideos, totalViews] = await Promise.all([
      Video.countDocuments({ userId }),
      Video.countDocuments({ userId, status: 'published' }),
      Video.aggregate([
        { $match: { userId } },
        { $group: { _id: null, total: { $sum: '$analytics.views' } } },
      ]).then((r: Array<{ total?: number }>) => r[0]?.total ?? 0),
    ])

    res.json({
      success: true,
      data: {
        totalVideos,
        publishedVideos,
        totalViews,
        averageEngagement: 0,
        topPlatform: 'instagram',
        weeklyGrowth: 0,
      },
    })
  } catch (err) { next(err) }
}

export const getVideoAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const video = await Video.findOne({ _id: req.params.videoId, userId: req.user!.userId }).select('viewCount likeCount title')
    res.json({ success: true, data: { viewCount: video?.viewCount ?? 0, likeCount: video?.likeCount ?? 0 } })
  } catch (err) { next(err) }
}

export const getPlatformAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: [] })
  } catch (err) { next(err) }
}

export const getAudienceAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: {} })
  } catch (err) { next(err) }
}

export const getGrowthAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: [] })
  } catch (err) { next(err) }
}

