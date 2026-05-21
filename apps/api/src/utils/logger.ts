// ====================================================
// Winston Logger
// ====================================================

import winston from 'winston'
import path from 'path'

const { combine, timestamp, errors, json, colorize, printf } = winston.format

const devFormat = printf(({ level, message, timestamp: ts, stack, ...meta }) => {
  const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : ''
  return `${ts} [${level}]: ${stack ?? message}${metaStr}`
})

const transports: winston.transport[] = [
  new winston.transports.Console({
    format:
      process.env['NODE_ENV'] === 'production'
        ? combine(timestamp(), errors({ stack: true }), json())
        : combine(colorize(), timestamp({ format: 'HH:mm:ss' }), errors({ stack: true }), devFormat),
  }),
]

// File logging in production
if (process.env['NODE_ENV'] === 'production') {
  transports.push(
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 10_485_760, // 10MB
      maxFiles: 5,
      format: combine(timestamp(), errors({ stack: true }), json()),
    }),
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 10_485_760,
      maxFiles: 10,
      format: combine(timestamp(), errors({ stack: true }), json()),
    })
  )
}

export const logger = winston.createLogger({
  level: process.env['LOG_LEVEL'] ?? 'info',
  format: combine(timestamp(), errors({ stack: true })),
  defaultMeta: { service: 'dosholyreel-api' },
  transports,
  silent: process.env['NODE_ENV'] === 'test',
})
