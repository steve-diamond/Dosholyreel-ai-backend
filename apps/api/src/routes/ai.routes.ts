import { Router } from 'express'
import { body, query } from 'express-validator'
import { authenticate, optionalAuthenticate } from '../middleware/auth.middleware'
import { validate } from '../middleware/validate.middleware'
import { aiLimiter } from '../middleware/rateLimit.middleware'
import * as aiController from '../controllers/ai.controller'

const router = Router()

// Generate devotional script
router.post(
  '/script',
  authenticate,
  aiLimiter,
  [
    body('verseReference').notEmpty().trim(),
    body('verseText').notEmpty().trim(),
    body('tone').optional().isString(),
    body('duration').optional().isInt({ min: 15, max: 180 }),
    body('audience').optional().isString(),
    body('churchName').optional().isString(),
  ],
  validate,
  aiController.generateScript
)

// Generate caption
router.post(
  '/caption',
  authenticate,
  aiLimiter,
  [
    body('verseReference').notEmpty().trim(),
    body('verseText').notEmpty().trim(),
    body('platform').isIn(['youtube', 'instagram', 'tiktok', 'facebook', 'twitter', 'snapchat']),
    body('script').optional().isString(),
  ],
  validate,
  aiController.generateCaption
)

// Generate hashtags
router.post(
  '/hashtags',
  authenticate,
  aiLimiter,
  [
    body('verseReference').notEmpty().trim(),
    body('platform').isIn(['youtube', 'instagram', 'tiktok', 'facebook', 'twitter', 'snapchat']),
    body('niche').optional().isString(),
  ],
  validate,
  aiController.generateHashtags
)

// Generate prayer
router.post(
  '/prayer',
  authenticate,
  aiLimiter,
  [
    body('topic').notEmpty().trim().isLength({ max: 200 }),
    body('context').optional().isString(),
    body('style').optional().isIn(['intercessory', 'thanksgiving', 'repentance', 'healing', 'declaration']),
  ],
  validate,
  aiController.generatePrayer
)

// Generate sermon outline
router.post(
  '/sermon',
  authenticate,
  aiLimiter,
  [
    body('verseReference').notEmpty().trim(),
    body('topic').notEmpty().trim(),
    body('denomination').optional().isString(),
  ],
  validate,
  aiController.generateSermonNotes
)

// Get AI usage stats
router.get('/usage', authenticate, aiController.getAIUsage)

export default router
