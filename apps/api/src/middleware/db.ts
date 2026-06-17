import { createMiddleware } from 'hono/factory'
import { createDb } from '@rootcamp/db'
import type { Db } from '@rootcamp/db'

type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
}

export const dbMiddleware = createMiddleware<{
  Bindings: Bindings
  Variables: {
    db: Db
  }
}>(async (c, next) => {
  const db = createDb(c.env.DATABASE_URL)
  c.set('db', db)
  await next()
})
