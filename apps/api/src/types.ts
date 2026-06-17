import type { Db } from '@rootcamp/db'
import type { Auth } from './auth'

export type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
}

export type Variables = {
  db: Db
  user: Auth['$Infer']['Session']['user']
  session: Auth['$Infer']['Session']['session']
}

export type AppEnv = {
  Bindings: Bindings
  Variables: Variables
}
