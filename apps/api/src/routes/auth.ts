import { Hono } from 'hono'
import { createAuth } from '../auth'

import type { AppEnv } from '../types'

const authRoutes = new Hono<AppEnv>()

authRoutes.all('/*', (c) => {
  const auth = createAuth(c.env, c.get('db'))
  return auth.handler(c.req.raw)
})

export { authRoutes }
