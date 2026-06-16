import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as authSchema from './auth-schema'
import * as modulesSchema from './modules-schema'

const schema = { ...authSchema, ...modulesSchema }

export function createDb(databaseUrl: string) {
  const sql = neon(databaseUrl)
  return drizzle(sql, { schema })
}

export type Db = ReturnType<typeof createDb>
export * from './auth-schema'
export * from './modules-schema'
