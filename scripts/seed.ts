import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../src/models/user.model'
import Church from '../src/models/church.model'
import { logger } from '../src/utils/logger'

const MONGODB_URI = process.env['MONGODB_URI'] ?? 'mongodb://localhost:27017/dosholyreel_dev'

const seed = async () => {
  await mongoose.connect(MONGODB_URI)
  logger.info('Connected to MongoDB')

  // Clear existing data
  await Promise.all([User.deleteMany({}), Church.deleteMany({})])
  logger.info('Cleared existing data')

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin@123456', 12)
  const admin = await User.create({
    firstName: 'Admin',
    lastName: 'User',
    username: 'admin',
    email: 'admin@dosholyreel.ai',
    password: adminPassword,
    role: 'admin',
    isVerified: true,
    subscriptionTier: 'enterprise',
  })

  // Create sample users
  const userPassword = await bcrypt.hash('User@123456', 12)
  const pastor = await User.create({
    firstName: 'Pastor',
    lastName: 'John',
    username: 'pastorjohn',
    email: 'pastor@example.com',
    password: userPassword,
    role: 'pastor',
    isVerified: true,
    subscriptionTier: 'church',
    bio: 'Senior Pastor at Grace Community Church',
  })

  const creator = await User.create({
    firstName: 'Grace',
    lastName: 'Adeyemi',
    username: 'graceadeyemi',
    email: 'grace@example.com',
    password: userPassword,
    role: 'creator',
    isVerified: true,
    subscriptionTier: 'creator',
    bio: 'Christian content creator',
  })

  // Create sample church
  await Church.create({
    name: 'Grace Community Church',
    description: 'A vibrant Christian community',
    adminId: pastor._id,
    pastors: [pastor._id],
    location: { city: 'Lagos', country: 'Nigeria' },
    denomination: 'Pentecostal',
    isVerified: true,
    membersCount: 3,
    members: [pastor._id, creator._id, admin._id],
  })

  logger.info('Seed completed successfully')
  logger.info(`Admin: admin@dosholyreel.ai / Admin@123456`)
  logger.info(`Pastor: pastor@example.com / User@123456`)
  logger.info(`Creator: grace@example.com / User@123456`)

  await mongoose.disconnect()
}

seed().catch((err) => {
  logger.error('Seed failed:', err)
  process.exit(1)
})
