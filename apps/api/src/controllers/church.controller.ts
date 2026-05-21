import type { Request, Response, NextFunction } from 'express'
import { Church } from '../models/church.model'
import { AppError } from '../middleware/error.middleware'

export const createChurch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const church = await Church.create({ ...req.body, adminId: req.user!.userId, pastors: [req.user!.userId] })
    res.status(201).json({ success: true, data: church })
  } catch (err) { next(err) }
}

export const getChurch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const church = await Church.findById(req.params.id)
    if (!church) throw new AppError('Church not found', 404)
    res.json({ success: true, data: church })
  } catch (err) { next(err) }
}

export const updateChurch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const church = await Church.findById(req.params.id)
    if (!church) throw new AppError('Church not found', 404)
    if (church.adminId.toString() !== req.user!.userId && req.user!.role !== 'admin') {
      throw new AppError('Not authorized', 403)
    }
    const updated = await Church.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    res.json({ success: true, data: updated })
  } catch (err) { next(err) }
}

export const deleteChurch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const church = await Church.findById(req.params.id)
    if (!church) throw new AppError('Church not found', 404)
    if (church.adminId.toString() !== req.user!.userId && req.user!.role !== 'admin') {
      throw new AppError('Not authorized', 403)
    }
    await church.deleteOne()
    res.json({ success: true, message: 'Church deleted' })
  } catch (err) { next(err) }
}

export const listChurches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Number(req.query.page ?? 1)
    const limit = Number(req.query.limit ?? 20)
    const query = req.query.q ? { name: new RegExp(String(req.query.q), 'i') } : {}
    const [churches, total] = await Promise.all([
      Church.find(query).skip((page - 1) * limit).limit(limit).sort({ membersCount: -1 }),
      Church.countDocuments(query),
    ])
    res.json({ success: true, data: churches, meta: { page, limit, total } })
  } catch (err) { next(err) }
}

export const verifyChurch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const church = await Church.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true })
    if (!church) throw new AppError('Church not found', 404)
    res.json({ success: true, data: church })
  } catch (err) { next(err) }
}

export const joinChurch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const church = await Church.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { members: req.user!.userId }, $inc: { membersCount: 1 } },
      { new: true }
    )
    if (!church) throw new AppError('Church not found', 404)
    res.json({ success: true, data: church })
  } catch (err) { next(err) }
}

export const leaveChurch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const church = await Church.findByIdAndUpdate(
      req.params.id,
      { $pull: { members: req.user!.userId }, $inc: { membersCount: -1 } },
      { new: true }
    )
    if (!church) throw new AppError('Church not found', 404)
    res.json({ success: true, data: church })
  } catch (err) { next(err) }
}

export const reviewVerification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, notes } = req.body as { status: string; notes?: string }
    const church = await Church.findByIdAndUpdate(
      req.params.churchId,
      { verificationStatus: status, verificationNotes: notes },
      { new: true }
    ).select('_id name verificationStatus')
    if (!church) { res.status(404).json({ success: false, message: 'Church not found' }); return }
    res.json({ success: true, data: church })
  } catch (err) { next(err) }
}

