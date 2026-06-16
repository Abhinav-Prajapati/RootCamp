import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

app.use('/*', cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))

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

export type AppType = typeof routes

export default app
