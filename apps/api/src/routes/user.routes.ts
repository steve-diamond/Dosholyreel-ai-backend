import { Router } from 'express'
import { body, query } from 'express-validator'
import { authenticate, authorize } from '../middleware/auth.middleware'
import { validate } from '../middleware/validate.middleware'
import * as userController from '../controllers/user.controller'
import { uploadLimiter } from '../middleware/rateLimit.middleware'

const router = Router()

// Get current user profile
router.get('/me', authenticate, userController.getMe)

// Update profile
router.patch(
  '/me',
  authenticate,
  [
    body('firstName').optional().trim().isLength({ min: 2, max: 50 }),
    body('lastName').optional().trim().isLength({ min: 2, max: 50 }),
    body('bio').optional().trim().isLength({ max: 500 }),
    body('location.country').optional().isString(),
    body('location.city').optional().isString(),
    body('preferences.language').optional().isIn(['en', 'fr', 'es', 'pt', 'sw', 'yo', 'ha', 'ig']),
    body('preferences.theme').optional().isIn(['dark', 'light', 'system']),
  ],
  validate,
  userController.updateProfile
)

// Upload avatar
router.post('/me/avatar', authenticate, uploadLimiter, userController.uploadAvatar)

// Get public profile by username
router.get('/:username', userController.getPublicProfile)

// Admin: list all users
router.get('/', authenticate, authorize('super_admin', 'admin'), userController.listUsers)

// Admin: update user role
router.patch(
  '/:userId/role',
  authenticate,
  authorize('super_admin', 'admin'),
  [body('role').isIn(['admin', 'moderator', 'pastor', 'church_admin', 'creator', 'user'])],
  validate,
  userController.updateUserRole
)

// Admin: ban user
router.post(
  '/:userId/ban',
  authenticate,
  authorize('super_admin', 'admin'),
  userController.banUser
)

export default router
