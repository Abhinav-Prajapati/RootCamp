import { Hono } from 'hono'
import { createAuth } from '../auth'

type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
}

const authRoutes = new Hono<{ Bindings: Bindings }>()

authRoutes.all('/*', (c) => {
  const auth = createAuth(c.env)
  return auth.handler(c.req.raw)
})

export { authRoutes }
