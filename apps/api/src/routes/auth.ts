import { Hono } from 'hono'
import { createAuth } from '../auth'

type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
}

const authRoutes = new Hono<{ Bindings: Bindings, Variables: { db: import('@rootcamp/db').Db } }>()

authRoutes.all('/*', (c) => {
  const auth = createAuth(c.env, c.get('db'))
  return auth.handler(c.req.raw)
})

export { authRoutes }
