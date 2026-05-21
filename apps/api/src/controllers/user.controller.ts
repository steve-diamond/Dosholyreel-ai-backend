import type { Request, Response, NextFunction } from 'express'
import { User } from '../models/user.model'
import { AppError } from '../middleware/error.middleware'
import { v2 as cloudinary } from 'cloudinary'

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user!.userId).select('-password -refreshTokens')
    if (!user) throw new AppError('User not found', 404)
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { firstName, lastName, bio, website, location, phoneNumber, preferences } = req.body
    const user = await User.findByIdAndUpdate(
      req.user!.userId,
      { firstName, lastName, bio, website, location, phoneNumber, preferences },
      { new: true, runValidators: true }
    ).select('-password -refreshTokens')
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

export const uploadAvatar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) throw new AppError('No file provided', 400)

    cloudinary.config({
      cloud_name: process.env['CLOUDINARY_CLOUD_NAME'],
      api_key: process.env['CLOUDINARY_API_KEY'],
      api_secret: process.env['CLOUDINARY_API_SECRET'],
    })

    const b64 = Buffer.from(req.file.buffer).toString('base64')
    const dataURI = `data:${req.file.mimetype};base64,${b64}`

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: `dosholyreel/avatars/${req.user!.userId}`,
      transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
    })

    const user = await User.findByIdAndUpdate(
      req.user!.userId,
      { avatar: result.secure_url },
      { new: true }
    ).select('-password -refreshTokens')

    res.json({ success: true, data: { avatar: result.secure_url, user } })
  } catch (err) { next(err) }
}

export const getPublicProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('firstName lastName username avatar bio website location followers following churchAffiliation')
    if (!user) throw new AppError('User not found', 404)
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

// Admin: list all users
export const listUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Number(req.query.page ?? 1)
    const limit = Number(req.query.limit ?? 20)
    const [users, total] = await Promise.all([
      User.find().select('-password -refreshTokens').skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(),
    ])
    res.json({ success: true, data: users, meta: { page, limit, total } })
  } catch (err) { next(err) }
}

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshTokens')
    if (!user) throw new AppError('User not found', 404)
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

export const suspendUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false })
    res.json({ success: true, message: 'User suspended' })
  } catch (err) { next(err) }
}

export const updateUserRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.params.userId as string
    const { role } = req.body as { role: string }
    const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('_id role')
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return }
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

export const banUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.params.userId as string
    const { reason } = req.body as { reason?: string }
    const user = await User.findByIdAndUpdate(
      userId,
      { isBanned: true, bannedReason: reason ?? 'Banned by admin' },
      { new: true }
    ).select('_id isBanned')
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return }
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

