import './ai.worker'
import './render.worker'
import './social.worker'
import './notification.worker'
import { logger } from '../utils/logger'

logger.info('All workers started successfully')

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received — shutting down workers...')
  process.exit(0)
})

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception in worker process:', err)
  process.exit(1)
})
