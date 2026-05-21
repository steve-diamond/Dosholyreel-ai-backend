// ====================================================
// Auth Routes
// ====================================================

import { Router } from 'express'
import { body, param } from 'express-validator'
import { AuthController } from '../controllers/auth.controller'
import { authenticate } from '../middleware/auth.middleware'
import { validate } from '../middleware/validate.middleware'
import { authLimiter, uploadLimiter } from '../middleware/rateLimit.middleware'

const router = Router()
const controller = new AuthController()

// ---- Registration / Login ----
router.post(
  '/register',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password')
      .isLength({ min: 8 })
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
      .withMessage('Password must be 8+ chars with uppercase, lowercase, number, and special char'),
    body('firstName').trim().isLength({ min: 2, max: 50 }).withMessage('First name required'),
    body('lastName').trim().isLength({ min: 2, max: 50 }).withMessage('Last name required'),
    body('username')
      .trim()
      .isLength({ min: 3, max: 30 })
      .matches(/^[a-z0-9_]+$/)
      .withMessage('Username must be 3-30 lowercase alphanumeric chars or underscores'),
    body('role')
      .optional()
      .isIn(['creator', 'pastor', 'church_admin', 'user'])
      .withMessage('Invalid role'),
  ],
  validate,
  controller.register
)

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty().withMessage('Password required'),
    body('mfaCode').optional().isLength({ min: 6, max: 8 }).isNumeric(),
  ],
  validate,
  controller.login
)

router.post('/logout', authenticate, controller.logout)
router.post('/logout-all', authenticate, controller.logoutAll)

// ---- Token refresh ----
router.post(
  '/refresh',
  [body('refreshToken').notEmpty()],
  validate,
  controller.refreshToken
)

// ---- Email verification ----
router.get('/verify-email/:token', param('token').notEmpty(), validate, controller.verifyEmail)
router.post(
  '/resend-verification',
  authLimiter,
  [body('email').isEmail().normalizeEmail()],
  validate,
  controller.resendVerification
)

// ---- Password management ----
router.post(
  '/forgot-password',
  authLimiter,
  [body('email').isEmail().normalizeEmail()],
  validate,
  controller.forgotPassword
)

router.post(
  '/reset-password',
  authLimiter,
  [
    body('token').notEmpty(),
    body('newPassword')
      .isLength({ min: 8 })
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/),
  ],
  validate,
  controller.resetPassword
)

router.post(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty(),
    body('newPassword')
      .isLength({ min: 8 })
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/),
  ],
  validate,
  controller.changePassword
)

// ---- MFA ----
router.post('/mfa/setup', authenticate, controller.setupMFA)
router.post(
  '/mfa/verify',
  authenticate,
  [body('code').isLength({ min: 6, max: 6 }).isNumeric()],
  validate,
  controller.verifyMFASetup
)
router.post('/mfa/disable', authenticate, [body('code').notEmpty()], validate, controller.disableMFA)

// ---- OAuth ----
router.get('/google', controller.googleOAuth)
router.get('/google/callback', controller.googleOAuthCallback)

// ---- Sessions ----
router.get('/sessions', authenticate, controller.getSessions)
router.delete('/sessions/:sessionId', authenticate, controller.revokeSession)

export default router
