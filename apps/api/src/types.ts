import type { Db } from '@rootcamp/db'
import type { AppAbility } from './authorization'
import type { Auth } from './auth'

export type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
  SUPABASE_S3_ACCESS_KEY: string
  SUPABASE_S3_SECRET_KEY: string
  SUPABASE_S3_ENDPOINT: string
  SUPABASE_S3_REGION: string
  RESEND_API_KEY: string
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
  GITHUB_CLIENT_ID: string
  GITHUB_CLIENT_SECRET: string
}

export type Variables = {
  db: Db
  auth: Auth
  user: Auth['$Infer']['Session']['user']
  session: Auth['$Infer']['Session']['session']
  ability: AppAbility
}

export type AppEnv = {
  Bindings: Bindings
  Variables: Variables
}
