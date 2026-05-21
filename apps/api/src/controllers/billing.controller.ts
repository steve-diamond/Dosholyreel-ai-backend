import type { Request, Response, NextFunction } from 'express'
import axios from 'axios'
import Subscription from '../models/subscription.model'
import { AppError } from '../middleware/error.middleware'

const PLANS = {
  free: { name: 'Free', price: 0, features: ['5 videos/month', 'Basic templates', 'Watermark'] },
  creator: { name: 'Creator', price: 15, features: ['50 videos/month', 'All templates', 'No watermark', 'AI voices'] },
  church: { name: 'Church', price: 49, features: ['200 videos/month', 'Team accounts', 'Analytics', 'Priority support'] },
  enterprise: { name: 'Enterprise', price: 199, features: ['Unlimited videos', 'White-label', 'API access', 'Dedicated support'] },
}

export const getPlans = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: PLANS })
  } catch (err) { next(err) }
}

export const getSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user!.userId, status: 'active' })
    res.json({ success: true, data: subscription ?? null })
  } catch (err) { next(err) }
}

export const initiatePaystack = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { plan, email } = req.body

    const planData = PLANS[plan as keyof typeof PLANS]
    if (!planData) throw new AppError('Invalid plan', 400)
    if (planData.price === 0) throw new AppError('Cannot checkout free plan', 400)

    const response = await axios.post(
      'https://api.paystack.co/transaction/initialize',
      {
        email,
        amount: planData.price * 100, // kobo
        metadata: { userId: req.user!.userId, plan },
        callback_url: `${process.env['API_URL']}/billing/paystack/callback`,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env['PAYSTACK_SECRET_KEY']}`,
          'Content-Type': 'application/json',
        },
      }
    )

    res.json({ success: true, data: response.data.data })
  } catch (err) { next(err) }
}

export const initiateFlutterwave = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { plan, email, name, phoneNumber } = req.body
    const planData = PLANS[plan as keyof typeof PLANS]
    if (!planData) throw new AppError('Invalid plan', 400)
    if (planData.price === 0) throw new AppError('Cannot checkout free plan', 400)

    const txRef = `dosholyreel-${req.user!.userId}-${Date.now()}`

    const response = await axios.post(
      'https://api.flutterwave.com/v3/payments',
      {
        tx_ref: txRef,
        amount: planData.price,
        currency: 'USD',
        redirect_url: `${process.env['API_URL']}/billing/flutterwave/callback`,
        customer: { email, name, phonenumber: phoneNumber },
        customizations: { title: 'DOSHOLYREEL-AI', description: `${planData.name} Plan` },
        meta: { userId: req.user!.userId, plan },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env['FLUTTERWAVE_SECRET_KEY']}`,
          'Content-Type': 'application/json',
        },
      }
    )

    res.json({ success: true, data: response.data.data })
  } catch (err) { next(err) }
}

export const cancelSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user!.userId, status: 'active' })
    if (!subscription) throw new AppError('No active subscription', 404)
    subscription.status = 'cancelled'
    subscription.cancelledAt = new Date()
    await subscription.save()
    res.json({ success: true, message: 'Subscription cancelled' })
  } catch (err) { next(err) }
}

export const getInvoices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: fetch payment records from Payment model
    res.json({ success: true, data: [] })
  } catch (err) { next(err) }
}

export const getBillingUsage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: { videosThisMonth: 0, aiTokensUsed: 0 } })
  } catch (err) { next(err) }
}

