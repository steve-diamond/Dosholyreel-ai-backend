import type { Request, Response, NextFunction } from 'express'
import crypto from 'crypto'
import Subscription from '../models/subscription.model'
import { User } from '../models/user.model'
import { logger } from '../utils/logger'

const verifyPaystackSignature = (payload: Buffer, signature: string): boolean => {
  const secret = process.env['PAYSTACK_SECRET_KEY'] ?? ''
  const hash = crypto.createHmac('sha512', secret).update(payload).digest('hex')
  return hash === signature
}

const verifyFlutterwaveSignature = (payload: Buffer, signature: string): boolean => {
  const secret = process.env['FLUTTERWAVE_SECRET_HASH'] ?? ''
  const hash = crypto.createHmac('sha256', secret).update(payload).digest('hex')
  return hash === signature
}

export const paystackWebhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const signature = req.headers['x-paystack-signature'] as string
    if (!verifyPaystackSignature(req.body as Buffer, signature)) {
      logger.warn('Invalid Paystack webhook signature')
      res.sendStatus(400); return
    }

    const event = JSON.parse((req.body as Buffer).toString())
    logger.info(`Paystack event: ${event.event}`)

    if (event.event === 'charge.success') {
      const { metadata, customer } = event.data
      const { userId, plan } = metadata ?? {}

      if (userId && plan) {
        await Subscription.findOneAndUpdate(
          { userId },
          {
            plan,
            status: 'active',
            provider: 'paystack',
            providerSubscriptionId: event.data.reference,
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
          { upsert: true, new: true }
        )
        await User.findByIdAndUpdate(userId, { subscriptionTier: plan })
      }
    }

    res.sendStatus(200)
  } catch (err) { next(err) }
}

export const flutterwaveWebhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const signature = req.headers['verif-hash'] as string
    if (!verifyFlutterwaveSignature(req.body as Buffer, signature)) {
      logger.warn('Invalid Flutterwave webhook signature')
      res.sendStatus(400); return
    }

    const event = JSON.parse((req.body as Buffer).toString())
    logger.info(`Flutterwave event: ${event.event}`)

    if (event.event === 'charge.completed' && event.data.status === 'successful') {
      const { meta } = event.data
      const userId = meta?.userId
      const plan = meta?.plan

      if (userId && plan) {
        await Subscription.findOneAndUpdate(
          { userId },
          {
            plan,
            status: 'active',
            provider: 'flutterwave',
            providerSubscriptionId: event.data.id.toString(),
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
          { upsert: true, new: true }
        )
        await User.findByIdAndUpdate(userId, { subscriptionTier: plan })
      }
    }

    res.sendStatus(200)
  } catch (err) { next(err) }
}
