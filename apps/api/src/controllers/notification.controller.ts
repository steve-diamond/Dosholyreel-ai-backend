import type { Request, Response, NextFunction } from 'express'
import Notification from '../models/notification.model'

export const listNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Number(req.query.page ?? 1)
    const limit = Number(req.query.limit ?? 20)
    const [notifications, total] = await Promise.all([
      Notification.find({ userId: req.user!.userId })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Notification.countDocuments({ userId: req.user!.userId }),
    ])
    res.json({ success: true, data: notifications, meta: { page, limit, total } })
  } catch (err) { next(err) }
}

export const markAllRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Notification.updateMany({ userId: req.user!.userId, isRead: false }, { isRead: true })
    res.json({ success: true, message: 'All notifications marked as read' })
  } catch (err) { next(err) }
}

export const markRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.userId },
      { isRead: true }
    )
    res.json({ success: true, message: 'Notification marked as read' })
  } catch (err) { next(err) }
}

export const deleteNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user!.userId })
    res.json({ success: true, message: 'Notification deleted' })
  } catch (err) { next(err) }
}

export const getUnreadCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const count = await Notification.countDocuments({ userId: req.user!.userId, isRead: false })
    res.json({ success: true, data: { count } })
  } catch (err) { next(err) }
}

