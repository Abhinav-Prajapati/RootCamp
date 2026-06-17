import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../types'
import { defineAbilityFor } from '@rootcamp/db'

export const abilityMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const user = c.get('user')
  if (user) {
    c.set('ability', defineAbilityFor(user))
  }
  await next()
})
