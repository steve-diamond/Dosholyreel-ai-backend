import type { Request, Response, NextFunction } from 'express'
import Post from '../models/post.model'
import Comment from '../models/comment.model'
import { AppError } from '../middleware/error.middleware'

export const getFeed = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Number(req.query.page ?? 1)
    const limit = Number(req.query.limit ?? 20)
    const posts = await Post.find({ visibility: 'public' })
      .populate('userId', 'firstName lastName username avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
    const total = await Post.countDocuments({ visibility: 'public' })
    res.json({ success: true, data: posts, meta: { page, limit, total } })
  } catch (err) { next(err) }
}

export const createPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await Post.create({ ...req.body, userId: req.user!.userId })
    await post.populate('userId', 'firstName lastName username avatar')
    res.status(201).json({ success: true, data: post })
  } catch (err) { next(err) }
}

export const getPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await Post.findById(req.params.postId).populate('userId', 'firstName lastName username avatar')
    if (!post) throw new AppError('Post not found', 404)
    res.json({ success: true, data: post })
  } catch (err) { next(err) }
}

export const deletePost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await Post.findById(req.params.postId)
    if (!post) throw new AppError('Post not found', 404)
    if (post.userId.toString() !== req.user!.userId && req.user!.role !== 'admin') {
      throw new AppError('Not authorized', 403)
    }
    await Post.findByIdAndUpdate(req.params.postId, { isDeleted: true })
    res.json({ success: true, message: 'Post deleted' })
  } catch (err) { next(err) }
}

export const likePost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Post.findByIdAndUpdate(req.params.postId, { $inc: { likesCount: 1 } })
    res.json({ success: true, message: 'Post liked' })
  } catch (err) { next(err) }
}

export const unlikePost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Post.findByIdAndUpdate(req.params.postId, { $inc: { likesCount: -1 } })
    res.json({ success: true, message: 'Post unliked' })
  } catch (err) { next(err) }
}

export const getComments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Stub — implement Comment model as needed
    res.json({ success: true, data: [] })
  } catch (err) { next(err) }
}

export const addComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Post.findByIdAndUpdate(req.params.postId, { $inc: { commentsCount: 1 } })
    res.status(201).json({ success: true, data: { message: 'Comment support coming soon' } })
  } catch (err) { next(err) }
}

export const getPrayerRequests = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const posts = await Post.find({ type: 'prayer', visibility: 'public' })
      .populate('userId', 'firstName lastName username avatar')
      .sort({ createdAt: -1 })
      .limit(50)
    res.json({ success: true, data: posts })
  } catch (err) { next(err) }
}

export const createPrayerRequest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await Post.create({ ...req.body, type: 'prayer', userId: req.user!.userId })
    res.status(201).json({ success: true, data: post })
  } catch (err) { next(err) }
}

export const getTestimonies = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const posts = await Post.find({ type: 'testimony', visibility: 'public' })
      .populate('userId', 'firstName lastName username avatar')
      .sort({ createdAt: -1 })
      .limit(50)
    res.json({ success: true, data: posts })
  } catch (err) { next(err) }
}

export const createTestimony = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await Post.create({ ...req.body, type: 'testimony', userId: req.user!.userId })
    res.status(201).json({ success: true, data: post })
  } catch (err) { next(err) }
}

export const followUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Update Follow relationship in User model
    res.json({ success: true, message: 'Follow functionality coming soon' })
  } catch (err) { next(err) }
}

export const unfollowUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, message: 'Unfollow functionality coming soon' })
  } catch (err) { next(err) }
}

export const deleteComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const commentId = req.params.commentId as string
    const userId = req.user!.userId
    const comment = await Comment.findOneAndDelete({ _id: commentId, userId })
    if (!comment) { res.status(404).json({ success: false, message: 'Comment not found' }); return }
    res.json({ success: true, message: 'Comment deleted' })
  } catch (err) { next(err) }
}

export const getFollowers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: [] })
  } catch (err) { next(err) }
}

export const getFollowing = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: [] })
  } catch (err) { next(err) }
}

export const prayForRequest = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, message: 'Prayer recorded' })
  } catch (err) { next(err) }
}

