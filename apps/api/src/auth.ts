import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import type { Db } from '@rootcamp/db'

import type { Bindings } from './types'

let authInstance: any = null;

export function createAuth(env: Bindings, db: Db) {
  if (authInstance) {
    return authInstance;
  }
  if (!env.BETTER_AUTH_TRUSTED_ORIGINS) {
    console.error('[Auth Error] No trusted origin found. Please set BETTER_AUTH_TRUSTED_ORIGINS in your environment variables.');
  }

  if (!db) {
    throw new Error('[Auth Error] Database instance (Db) is required for createAuth')
  }

  authInstance = betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: env.BETTER_AUTH_TRUSTED_ORIGINS ? env.BETTER_AUTH_TRUSTED_ORIGINS.split(',') : [],
    database: drizzleAdapter(db, { provider: 'pg' }),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "student"
        }
      }
    },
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

  return authInstance;
}

export type Auth = ReturnType<typeof createAuth>

