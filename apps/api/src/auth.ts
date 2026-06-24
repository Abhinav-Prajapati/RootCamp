import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import type { Db } from '@rootcamp/db'

import type { Bindings } from './types'



export function createAuth(env: Bindings, db: Db) {
  if (!env.BETTER_AUTH_TRUSTED_ORIGINS) {
    console.error('[Auth Error] No trusted origin found. Please set BETTER_AUTH_TRUSTED_ORIGINS in your environment variables.');
  }

  if (!db) {
    throw new Error('[Auth Error] Database instance (Db) is required for createAuth')
  }

  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: env.BETTER_AUTH_TRUSTED_ORIGINS ? env.BETTER_AUTH_TRUSTED_ORIGINS.split(',').map(s => s.trim()) : [],
    database: drizzleAdapter(db, { provider: 'pg' }),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "student"
        },
        modulesCompleted: {
          type: "number",
          required: false,
          defaultValue: 0
        },
        totalXp: {
          type: "number",
          required: false,
          defaultValue: 0
        }
      }
    },
    emailAndPassword: {
      enabled: true,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 days
      updateAge: 60 * 60 * 24, // 1 day
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
  })
}

export type Auth = ReturnType<typeof createAuth>

