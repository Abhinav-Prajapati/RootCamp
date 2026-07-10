import { createMiddleware } from 'hono/factory'
import { createAuth } from '../auth'
import { UnauthorizedError } from '../lib/errors'

import type { AppEnv } from '../types'

/**
 * Authentication middleware.
 *
 * Resolves the Better Auth session from the request cookies/headers
 * and stores the user + session on the Hono context.
 *
 * The Auth instance is also stored on context so the auth route
 * handler can reuse it instead of creating a second instance.
 */
export const authMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const auth = createAuth(c.env, c.get('db'))
  // Store auth on context so routes/auth.ts can reuse it
  c.set('auth', auth)

  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  })

  if (!session) {
    throw new UnauthorizedError()
  }

  c.set('user', session.user)
  c.set('session', session.session)

  await next()
})
