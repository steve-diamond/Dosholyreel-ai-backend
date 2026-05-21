// ====================================================
// Shared MongoDB connection for packages/database
// ====================================================

import mongoose from 'mongoose'

let isConnected = false

export async function connectDatabase(uri?: string, dbName?: string): Promise<void> {
  if (isConnected) return

  const mongoUri = uri ?? process.env['MONGODB_URI']
  if (!mongoUri) throw new Error('MONGODB_URI is not defined')

  mongoose.set('strictQuery', true)

  await mongoose.connect(mongoUri, {
    dbName: dbName ?? process.env['MONGODB_DB_NAME'] ?? 'dosholyreel',
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    heartbeatFrequencyMS: 10_000,
    retryWrites: true,
    w: 'majority',
  })

  isConnected = true

  mongoose.connection.on('error', () => { isConnected = false })
  mongoose.connection.on('disconnected', () => { isConnected = false })
  mongoose.connection.on('reconnected', () => { isConnected = true })
}

export async function disconnectDatabase(): Promise<void> {
  if (!isConnected) return
  await mongoose.connection.close()
  isConnected = false
}

export function getConnectionStatus(): boolean {
  return isConnected
}
