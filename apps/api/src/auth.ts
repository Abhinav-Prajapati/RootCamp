import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { createDb } from '@rootcamp/db'
import type { Db } from '@rootcamp/db'

type Env = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
}

export function createAuth(env: Env, db: Db) {
  if (!env.BETTER_AUTH_TRUSTED_ORIGINS) {
    console.error('[Auth Error] No trusted origin found. Please set BETTER_AUTH_TRUSTED_ORIGINS in your environment variables.');
  }

  if (!db) {
    throw new Error('[Auth Error] Database instance (Db) is required for createAuth')
  }

  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: env.BETTER_AUTH_TRUSTED_ORIGINS ? env.BETTER_AUTH_TRUSTED_ORIGINS.split(',') : [],
    database: drizzleAdapter(db, { provider: 'pg' }),
    emailAndPassword: {
      enabled: true,
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
  })
}

export type Auth = ReturnType<typeof createAuth>

