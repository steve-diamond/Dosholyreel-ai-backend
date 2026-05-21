import type { Request, Response, NextFunction } from 'express'
import { AIService } from '../services/ai.service'
import { AppError } from '../middleware/error.middleware'

const aiService = new AIService()

export const generateScript = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { verse, tone, duration } = req.body
    const result = await aiService.generateDevotionalScript(verse, { tone, duration })
    res.json({ success: true, data: result })
  } catch (err) { next(err) }
}

export const generateCaption = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { verse, platform, script } = req.body
    const result = await aiService.generateCaption(verse, platform, script)
    res.json({ success: true, data: result })
  } catch (err) { next(err) }
}

export const generateHashtags = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { verse, platform, niche } = req.body
    const result = await aiService.generateHashtags(verse, platform, niche ?? '')
    res.json({ success: true, data: result })
  } catch (err) { next(err) }
}

export const generatePrayer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { topic, audience, tone, duration } = req.body
    const result = await aiService.generate({
      taskType: 'prayer',
      context: { topic, audience, tone, duration: duration ? Number(duration) : undefined },
      userId: req.user!.userId,
    })
    res.json({ success: true, data: result })
  } catch (err) { next(err) }
}

export const generateSermonNotes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { verse, topic, audience, tone } = req.body
    const result = await aiService.generate({
      taskType: 'sermon_outline',
      context: { verse: verse ? { reference: verse.reference, text: verse.text, book: '', chapter: 0, verse: 0, translation: 'NIV' } : undefined, topic, audience, tone, duration: 30 },
      userId: req.user!.userId,
    })
    res.json({ success: true, data: result })
  } catch (err) { next(err) }
}

export const getAIUsage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // This would query the DB for AI usage records for the user
    res.json({ success: true, data: { message: 'Usage data not yet implemented' } })
  } catch (err) { next(err) }
}

