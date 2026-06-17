import { createMiddleware } from 'hono/factory'
import { createDb } from '@rootcamp/db'
import type { AppEnv } from '../types'
import type { Db } from '@rootcamp/db'

let globalDb: Db | null = null;

export const dbMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  if (!globalDb) {
    globalDb = createDb(c.env.DATABASE_URL)
  }
  c.set('db', globalDb)
  await next()
})
