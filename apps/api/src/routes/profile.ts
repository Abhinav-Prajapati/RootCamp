import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { abilityMiddleware } from '../middleware/ability'
import { zValidator } from '@hono/zod-validator'

import { UpdateProfileSchema } from '../schemas/profile'
import { ValidationError } from '../lib/errors'
import { ok } from '../lib/response'
import { authorize } from '../authorization'
import { ProfileService } from '../services/profile'

import type { AppEnv } from '../types'

const app = new Hono<AppEnv>()

app.use('/*', authMiddleware)
app.use('/*', abilityMiddleware)

const profileRoutes = app
  .get('/', async (c) => {
    const sessionUser = c.get('user')
    const db = c.get('db')
    const ability = c.get('ability')

    const dbUser = await ProfileService.getProfile(db, sessionUser.id)
    authorize(ability, 'read', { ...dbUser, kind: 'User' })

    return c.json({
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        image: dbUser.image,
        createdAt: dbUser.createdAt,
        totalXp: dbUser.totalXp,
        userType: 'free',
        modulesCompleted: dbUser.modulesCompleted,
      },
    })
  })
  .patch('/', zValidator('json', UpdateProfileSchema), async (c) => {
    const sessionUser = c.get('user')
    const body = c.req.valid('json')
    const ability = c.get('ability')
    const db = c.get('db')

    if (
      body.name === undefined &&
      body.image === undefined &&
      body.linuxExperience === undefined &&
      body.primaryGoal === undefined
    ) {
      throw new ValidationError('No valid fields provided for update')
    }

    const existingUser = await ProfileService.getProfile(db, sessionUser.id)
    authorize(ability, 'update', { ...existingUser, kind: 'User' })

    const updates: Partial<{ name: string; image: string; linuxExperience: string; primaryGoal: string }> = {}
    if (body.name !== undefined) updates.name = body.name
    if (body.image !== undefined) updates.image = body.image
    if (body.linuxExperience !== undefined) updates.linuxExperience = body.linuxExperience
    if (body.primaryGoal !== undefined) updates.primaryGoal = body.primaryGoal

    await ProfileService.updateProfile(db, sessionUser.id, updates)

    return c.json({
      success: true,
      message: 'Profile updated successfully',
      updatedFields: updates,
    })
  })

export { profileRoutes }
