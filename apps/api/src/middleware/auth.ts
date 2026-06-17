import { createMiddleware } from 'hono/factory'
import { createAuth } from '../auth'

import type { AppEnv } from '../types'

export const authMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const auth = createAuth(c.env, c.get('db'))
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  })

  if (!session) {
    return c.json({ message: 'Unauthorized' }, 401)
  }

  c.set('user', session.user)
  c.set('session', session.session)
  
  await next()
})
