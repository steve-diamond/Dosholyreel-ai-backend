import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import * as notificationController from '../controllers/notification.controller'

const router = Router()

// Get notifications
router.get('/', authenticate, notificationController.listNotifications)

// Mark as read
router.patch('/:notificationId/read', authenticate, notificationController.markRead)

// Mark all as read
router.patch('/read-all', authenticate, notificationController.markAllRead)

// Delete notification
router.delete('/:notificationId', authenticate, notificationController.deleteNotification)

// Get unread count
router.get('/unread-count', authenticate, notificationController.getUnreadCount)

export default router
