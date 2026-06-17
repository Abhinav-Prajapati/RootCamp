import { createMiddleware } from 'hono/factory'
import { createAuth } from '../auth'

type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
}

export const authMiddleware = createMiddleware<{
  Bindings: Bindings
  Variables: {
    user: any
    session: any
    db: import('@rootcamp/db').Db
  }
}>(async (c, next) => {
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
