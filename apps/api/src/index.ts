import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'

type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('/*', cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))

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
      // Initialize Neon HTTP connection with the URL from Cloudflare bindings (.dev.vars)
      const sql = neon(c.env.DATABASE_URL)
      const db = drizzle(sql)
      
      // Execute a simple query to test connection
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

export type AppType = typeof routes

export default app
