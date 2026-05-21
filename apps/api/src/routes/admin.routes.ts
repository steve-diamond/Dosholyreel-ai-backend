import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.middleware'
import * as adminController from '../controllers/admin.controller'

const router = Router()

// All admin routes require authentication + admin role
router.use(authenticate)
router.use(authorize('super_admin', 'admin'))

// Stats
router.get('/stats', adminController.getOverview)

// User management
router.get('/users', adminController.getUsers)
router.patch('/users/:userId/ban', adminController.banUser)
router.patch('/users/:userId/unban', adminController.unbanUser)

// Video management
router.get('/videos', adminController.getVideos)
router.patch('/videos/:videoId/flag', adminController.flagVideo)
router.patch('/videos/:videoId/unflag', adminController.unflagVideo)

// Moderation
router.get('/moderation', adminController.getModeration)

// Church verifications
router.get('/churches/pending', adminController.getVerifications)

// AI stats
router.get('/ai', adminController.getAIStats)

// System health
router.get('/system', adminController.getSystemHealth)

export default router
