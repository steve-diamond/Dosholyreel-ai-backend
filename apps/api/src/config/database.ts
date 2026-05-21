// ====================================================
// Database Connection
// ====================================================

import mongoose from 'mongoose'
import { logger } from '../utils/logger'

let isConnected = false

export async function connectDatabase(): Promise<void> {
  if (isConnected) {
    logger.info('Database already connected')
    return
  }

  const mongoUri = process.env['MONGODB_URI']
  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is not defined')
  }

  try {
    mongoose.set('strictQuery', true)

    await mongoose.connect(mongoUri, {
      dbName: process.env['MONGODB_DB_NAME'] ?? 'dosholyreel',
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000,
      socketTimeoutMS: 45_000,
      heartbeatFrequencyMS: 10_000,
      retryWrites: true,
      w: 'majority',
    })

    isConnected = true
    logger.info('✅ MongoDB Atlas connected successfully')

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err)
      isConnected = false
    })

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Attempting reconnect...')
      isConnected = false
    })

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected')
      isConnected = true
    })
  } catch (error) {
    logger.error('Failed to connect to MongoDB:', error)
    throw error
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (!isConnected) return
  await mongoose.connection.close()
  isConnected = false
  logger.info('MongoDB disconnected')
}
