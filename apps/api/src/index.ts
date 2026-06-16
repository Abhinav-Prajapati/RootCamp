import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { neon } from '@neondatabase/serverless'

import { authRoutes } from './routes/auth'
import { profileRoutes } from './routes/profile'

type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
}

const app = new Hono<{ Bindings: Bindings }>()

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

app.route('/', authRoutes)
app.route('/api/profile', profileRoutes)

app.get('/', (c) => {
  return c.text('Hono API is running!')
})

const routes = app
  .get('/api/hello', (c) => {
    return c.json({
      message: 'Hello from Hono on Cloudflare Workers!',
    })
  })
  .post('/api/echo', async (c) => {
    const body = await c.req.json<{ name: string }>()
    return c.json({
      reply: `Nice to meet you, ${body.name}!`,
    })
  })
  .get('/api/db-test', async (c) => {
    try {
      const sql = neon(c.env.DATABASE_URL)
      const result = await sql`SELECT 1 as connection_test`
      return c.json({
        success: true,
        message: 'Successfully connected to Neon Database!',
        result
      })
    } catch (error: any) {
      return c.json({
        success: false,
        message: 'Failed to connect to Database.',
        error: error.message
      }, 500)
    }
  })
  .route('/api/profile', profileRoutes)

export type AppType = typeof routes

export default app
