import { Router } from 'express'
import { body } from 'express-validator'
import { authenticate, authorize, optionalAuthenticate } from '../middleware/auth.middleware'
import { validate } from '../middleware/validate.middleware'
import * as churchController from '../controllers/church.controller'

const router = Router()

// List churches (public)
router.get('/', optionalAuthenticate, churchController.listChurches)

// Get single church (public)
router.get('/:slug', optionalAuthenticate, churchController.getChurch)

// Create church
router.post(
  '/',
  authenticate,
  [
    body('name').notEmpty().trim().isLength({ min: 3, max: 200 }),
    body('denomination').isIn([
      'pentecostal', 'baptist', 'methodist', 'anglican', 'catholic', 'orthodox',
      'presbyterian', 'lutheran', 'adventist', 'charismatic', 'non_denominational', 'reformed', 'other',
    ]),
    body('address.country').notEmpty().isString(),
    body('address.city').notEmpty().isString(),
    body('size').isIn(['small', 'medium', 'large', 'mega']),
  ],
  validate,
  churchController.createChurch
)

// Update church
router.patch('/:churchId', authenticate, churchController.updateChurch)

// Submit for verification
router.post(
  '/:churchId/verify',
  authenticate,
  [
    body('documents').isArray({ min: 1 }),
    body('adminName').notEmpty().trim(),
    body('adminTitle').notEmpty().trim(),
    body('adminPhone').notEmpty().trim(),
  ],
  validate,
  churchController.verifyChurch
)

// Admin: approve/reject verification
router.post(
  '/:churchId/verify/review',
  authenticate,
  authorize('super_admin', 'admin'),
  [
    body('status').isIn(['verified', 'rejected']),
    body('notes').optional().isString(),
  ],
  validate,
  churchController.reviewVerification
)

// Join church
router.post('/:churchId/join', authenticate, churchController.joinChurch)

// Leave church
router.post('/:churchId/leave', authenticate, churchController.leaveChurch)

export default router
