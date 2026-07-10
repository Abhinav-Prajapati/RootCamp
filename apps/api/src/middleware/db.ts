import { createMiddleware } from 'hono/factory'
import { createDb } from '@rootcamp/db'
import type { AppEnv } from '../types'

/**
 * Caches the Drizzle instance per Worker isolate to avoid
 * re-initialising the ORM schema on every request.
 *
 * The neon HTTP driver itself is stateless, so the cache key
 * is simply the DATABASE_URL.
 */
let cachedDbUrl: string | null = null
let cachedDb: ReturnType<typeof createDb> | null = null

export const dbMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const url = c.env.DATABASE_URL

  if (!cachedDb || cachedDbUrl !== url) {
    cachedDb = createDb(url)
    cachedDbUrl = url
  }

  c.set('db', cachedDb)
  await next()
})
