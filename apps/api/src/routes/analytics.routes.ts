import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import * as analyticsController from '../controllers/analytics.controller'

const router = Router()

// Dashboard stats
router.get('/dashboard', authenticate, analyticsController.getDashboard)

// Video analytics
router.get('/videos/:videoId', authenticate, analyticsController.getVideoAnalytics)

// Platform breakdown
router.get('/platforms', authenticate, analyticsController.getPlatformAnalytics)

// Audience insights
router.get('/audience', authenticate, analyticsController.getAudienceAnalytics)

// Growth chart data
router.get('/growth', authenticate, analyticsController.getGrowthAnalytics)

export default router
