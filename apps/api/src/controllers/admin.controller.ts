import type { Request, Response, NextFunction } from 'express'
import { User } from '../models/user.model'
import { Video } from '../models/video.model'
import { Church } from '../models/church.model'
import Subscription from '../models/subscription.model'
import mongoose from 'mongoose'

// ---- Stats ----
export const getOverview = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const today = new Date(); today.setHours(0, 0, 0, 0)

    const [
      totalUsers, activeUsers, totalVideos, totalChurches,
      newUsersThisWeek, videosThisWeek,
    ] = await Promise.all([
      User.countDocuments({ isDeleted: false }),
      User.countDocuments({ lastLoginAt: { $gte: thirtyDaysAgo }, isDeleted: false }),
      Video.countDocuments(),
      Church.countDocuments(),
      User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Video.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    ])

    res.json({
      success: true,
      data: {
        totalUsers, activeUsers, totalVideos, totalChurches,
        newUsersThisWeek, videosThisWeek,
        mrr: 0, mrrGrowth: 0,
        aiJobsToday: 0, failedJobsToday: 0,
      },
    })
  } catch (err) { next(err) }
}

// ---- Users ----
export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, Number(req.query['page'] ?? 1))
    const limit = Math.min(100, Math.max(1, Number(req.query['limit'] ?? 20)))
    const search = typeof req.query['search'] === 'string' ? req.query['search'].trim() : ''

    const filter: mongoose.FilterQuery<typeof User> = { isDeleted: false }
    if (search) {
      filter['$or'] = [
        { email: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
      ]
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-passwordHash -auth.mfaSecret -auth.mfaBackupCodes -auth.refreshTokens -auth.emailVerifyToken -auth.passwordResetToken')
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ])
    res.json({ success: true, data: { users, total } })
  } catch (err) { next(err) }
}

export const banUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params
    const { reason } = req.body as { reason?: string }
    const user = await User.findByIdAndUpdate(
      userId,
      { isBanned: true, bannedReason: reason ?? 'Banned by admin' },
      { new: true }
    ).select('_id isBanned')
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return }
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

export const unbanUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params
    const user = await User.findByIdAndUpdate(
      userId,
      { isBanned: false, $unset: { bannedReason: '' } },
      { new: true }
    ).select('_id isBanned')
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return }
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

// ---- Videos ----
export const getVideos = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, Number(req.query['page'] ?? 1))
    const limit = Math.min(100, Math.max(1, Number(req.query['limit'] ?? 20)))
    const search = typeof req.query['search'] === 'string' ? req.query['search'].trim() : ''

    const filter: mongoose.FilterQuery<typeof Video> = {}
    if (search) filter['title'] = { $regex: search, $options: 'i' }

    const [videos, total] = await Promise.all([
      Video.find(filter)
        .populate('userId', 'firstName lastName username')
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Video.countDocuments(filter),
    ])
    res.json({ success: true, data: { videos, total } })
  } catch (err) { next(err) }
}

export const flagVideo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { videoId } = req.params
    const video = await Video.findByIdAndUpdate(
      videoId,
      { isFlagged: true },
      { new: true }
    ).select('_id isFlagged')
    if (!video) { res.status(404).json({ success: false, message: 'Video not found' }); return }
    res.json({ success: true, data: video })
  } catch (err) { next(err) }
}

export const unflagVideo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { videoId } = req.params
    const video = await Video.findByIdAndUpdate(
      videoId,
      { isFlagged: false },
      { new: true }
    ).select('_id isFlagged')
    if (!video) { res.status(404).json({ success: false, message: 'Video not found' }); return }
    res.json({ success: true, data: video })
  } catch (err) { next(err) }
}

// ---- Moderation ----
export const getModeration = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: [] })
  } catch (err) { next(err) }
}

// ---- Churches ----
export const getVerifications = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const churches = await Church.find({ isVerified: false }).sort({ createdAt: -1 }).limit(20)
    res.json({ success: true, data: churches })
  } catch (err) { next(err) }
}

// ---- AI / System ----
export const getAIStats = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: { totalTokensUsed: 0, totalRequests: 0 } })
  } catch (err) { next(err) }
}

export const getSystemHealth = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      success: true,
      data: {
        status: 'healthy',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        timestamp: new Date().toISOString(),
      },
    })
  } catch (err) { next(err) }
}
