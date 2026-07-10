import { createMiddleware } from 'hono/factory'
import { defineAbilityFor } from '../authorization'

import type { AppEnv } from '../types'

export const abilityMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const user = c.get('user')
  c.set('ability', defineAbilityFor(user))
  await next()
})
