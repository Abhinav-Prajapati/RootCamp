import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { dbMiddleware } from './middleware/db'
import { globalErrorHandler } from './middleware/error-handler'

import { authRoutes } from './routes/auth'
import { profileRoutes } from './routes/profile'
import { progressRoutes } from './routes/progress'
import { moduleRoutes } from './routes/modules'
import { storageRouter } from './routes/storage'

import type { AppEnv } from './types'

const app = new Hono<AppEnv>()

app.onError(globalErrorHandler)


app.use('/*', dbMiddleware)
app.use('/*', (c, next) => {
  if (!c.env.BETTER_AUTH_TRUSTED_ORIGINS) {
    console.error('[CORS Error] No trusted origin found. Please set BETTER_AUTH_TRUSTED_ORIGINS in your environment variables.');
  }
  const allowedOrigins = c.env.BETTER_AUTH_TRUSTED_ORIGINS ? c.env.BETTER_AUTH_TRUSTED_ORIGINS.split(',').map(s => s.trim()) : [];

  const corsMiddleware = cors({
    origin: (origin) => {
      if (!origin) return allowedOrigins[0] || '*';

      if (allowedOrigins.includes(origin)) return origin;
      for (const allowed of allowedOrigins) {
        if (allowed.includes('*')) {
          const regexPattern = allowed.replace(/\./g, '\\.').replace(/\*/g, '.*');
          const regex = new RegExp('^' + regexPattern + '$');
          if (regex.test(origin)) {
            return origin;
          }
        }
      }
      return allowedOrigins[0];
    },
    credentials: true,
  })
  return corsMiddleware(c, next)
})

const routes = app
  .route('/api/auth', authRoutes)
  .route('/api/profile', profileRoutes)
  .route('/api/progress', progressRoutes)
  .route('/api/modules', moduleRoutes)
  .route('/api/storage', storageRouter)

export type AppType = typeof routes

export default app