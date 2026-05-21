import { Router } from 'express'
import * as webhookController from '../controllers/webhook.controller'

const router = Router()

// Paystack webhook
router.post('/paystack', webhookController.paystackWebhook)

// Flutterwave webhook
router.post('/flutterwave', webhookController.flutterwaveWebhook)

export default router
