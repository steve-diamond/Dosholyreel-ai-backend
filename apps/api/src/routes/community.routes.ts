import { Router } from 'express'
import { body } from 'express-validator'
import { authenticate } from '../middleware/auth.middleware'
import { validate } from '../middleware/validate.middleware'
import * as communityController from '../controllers/community.controller'
import { rateLimiter } from '../middleware/rateLimit.middleware'

const router = Router()

// ---- Posts ----
router.get('/feed', authenticate, communityController.getFeed)
router.post(
  '/posts',
  authenticate,
  rateLimiter,
  [
    body('content').notEmpty().trim().isLength({ min: 1, max: 5000 }),
    body('postType').isIn(['text', 'verse', 'prayer_request', 'testimony', 'announcement', 'event_share']),
    body('visibility').optional().isIn(['public', 'followers', 'church_only', 'private']),
    body('tags').optional().isArray(),
  ],
  validate,
  communityController.createPost
)
router.get('/posts/:postId', communityController.getPost)
router.delete('/posts/:postId', authenticate, communityController.deletePost)

// ---- Comments ----
router.get('/posts/:postId/comments', communityController.getComments)
router.post(
  '/posts/:postId/comments',
  authenticate,
  [body('content').notEmpty().trim().isLength({ min: 1, max: 2000 })],
  validate,
  communityController.addComment
)
router.delete('/posts/:postId/comments/:commentId', authenticate, communityController.deleteComment)

// ---- Likes ----
router.post('/posts/:postId/like', authenticate, communityController.likePost)

// ---- Follow ----
router.post('/follow/:userId', authenticate, communityController.followUser)
router.get('/followers/:userId', communityController.getFollowers)
router.get('/following/:userId', communityController.getFollowing)

// ---- Prayer Requests ----
router.get('/prayers', communityController.getPrayerRequests)
router.post(
  '/prayers',
  authenticate,
  [
    body('title').notEmpty().trim().isLength({ max: 200 }),
    body('description').notEmpty().trim().isLength({ max: 2000 }),
    body('category').isIn(['healing', 'salvation', 'finances', 'family', 'marriage', 'deliverance', 'guidance', 'peace', 'protection', 'other']),
    body('isAnonymous').optional().isBoolean(),
  ],
  validate,
  communityController.createPrayerRequest
)
router.post('/prayers/:prayerId/pray', authenticate, communityController.prayForRequest)

// ---- Testimonies ----
router.get('/testimonies', communityController.getTestimonies)
router.post(
  '/testimonies',
  authenticate,
  [
    body('title').notEmpty().trim().isLength({ max: 200 }),
    body('content').notEmpty().trim().isLength({ min: 50, max: 5000 }),
    body('category').optional().isString(),
  ],
  validate,
  communityController.createTestimony
)

export default router
