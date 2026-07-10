import { Hono } from 'hono'
import { createAuth } from '../auth'

import type { AppEnv } from '../types'

const authRoutes = new Hono<AppEnv>()

authRoutes.all('/*', (c) => {
  // Reuse the auth instance from middleware if available,
  // otherwise create a new one (auth routes don't go through authMiddleware)
  const auth = c.get('auth') ?? createAuth(c.env, c.get('db'))
  return auth.handler(c.req.raw)
})

export { authRoutes }
