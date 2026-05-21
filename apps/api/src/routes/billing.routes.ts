import { Router } from 'express'
import { body } from 'express-validator'
import { authenticate } from '../middleware/auth.middleware'
import { validate } from '../middleware/validate.middleware'
import * as billingController from '../controllers/billing.controller'

const router = Router()

// Get current subscription
router.get('/subscription', authenticate, billingController.getSubscription)

// Get plans
router.get('/plans', billingController.getPlans)

// Create checkout (Paystack)
router.post(
  '/checkout/paystack',
  authenticate,
  [
    body('planId').notEmpty().isString(),
    body('interval').isIn(['monthly', 'yearly']),
  ],
  validate,
  billingController.initiatePaystack
)

// Create checkout (Flutterwave)
router.post(
  '/checkout/flutterwave',
  authenticate,
  [
    body('planId').notEmpty().isString(),
    body('interval').isIn(['monthly', 'yearly']),
  ],
  validate,
  billingController.initiateFlutterwave
)

// Cancel subscription
router.post('/subscription/cancel', authenticate, billingController.cancelSubscription)

// Get invoices
router.get('/invoices', authenticate, billingController.getInvoices)

// Get usage
router.get('/usage', authenticate, billingController.getBillingUsage)

export default router
