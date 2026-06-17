import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { dbMiddleware } from './middleware/db'

import { authRoutes } from './routes/auth'
import { profileRoutes } from './routes/profile'
import { progressRoutes } from './routes/progress'
import { moduleRoutes } from './routes/modules'

type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
}

const app = new Hono<{ Bindings: Bindings, Variables: { db: import('@rootcamp/db').Db } }>()

app.use('/*', dbMiddleware)
app.use('/*', (c, next) => {
  if (!c.env.BETTER_AUTH_TRUSTED_ORIGINS) {
    console.error('[CORS Error] No trusted origin found. Please set BETTER_AUTH_TRUSTED_ORIGINS in your environment variables.');
  }
  const corsMiddleware = cors({
    origin: c.env.BETTER_AUTH_TRUSTED_ORIGINS ? c.env.BETTER_AUTH_TRUSTED_ORIGINS.split(',') : [],
    credentials: true,
  })
  return corsMiddleware(c, next)
})

const routes = app
  .route('/api/auth', authRoutes)
  .route('/api/profile', profileRoutes)
  .route('/api/progress', progressRoutes)
  .route('/api/modules', moduleRoutes)

export type AppType = typeof routes

export default app
