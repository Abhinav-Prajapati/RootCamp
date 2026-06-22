import { createMiddleware } from 'hono/factory'
import { defineAbilityFor } from '@rootcamp/db'

import type { AppEnv } from '../types'
import type { User } from '@rootcamp/db'

export const abilityMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const user = c.get('user')
  c.set('ability', defineAbilityFor(user as User))
  await next()
})
