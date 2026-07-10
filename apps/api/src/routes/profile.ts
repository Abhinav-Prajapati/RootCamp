import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { abilityMiddleware } from '../middleware/ability'
import { zValidator } from '@hono/zod-validator'

import { UpdateProfileSchema } from '../schemas/profile'
import { NotFoundError, ForbiddenError, ValidationError } from '../lib/errors'

import { user as userTable } from '@rootcamp/db'
import { eq } from 'drizzle-orm'

import type { AppEnv } from '../types'

const app = new Hono<AppEnv>()

app.use('/*', authMiddleware)
app.use('/*', abilityMiddleware)

const profileRoutes = app
  .get('/', async (c) => {
    const sessionUser = c.get('user')
    const db = c.get('db')
    const ability = c.get('ability')

    const [dbUser] = await db.select().from(userTable).where(eq(userTable.id, sessionUser.id))

    if (!dbUser) {
      throw new NotFoundError('User', sessionUser.id)
    }

    if (ability.cannot('read', { ...dbUser, kind: 'User' })) {
      throw new ForbiddenError()
    }

    return c.json({
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        image: dbUser.image,
        createdAt: dbUser.createdAt,
        totalXp: dbUser.totalXp,
        userType: 'free',
        modulesCompleted: dbUser.modulesCompleted
      }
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

    const [dbUser] = await db.select().from(userTable).where(eq(userTable.id, sessionUser.id))
    if (!dbUser) throw new NotFoundError('User', sessionUser.id)

    if (ability.cannot('update', { ...dbUser, kind: 'User' })) {
      throw new ForbiddenError()
    }

    const updates: Partial<{ name: string; image: string; linuxExperience: string; primaryGoal: string }> = {}
    if (body.name !== undefined) updates.name = body.name
    if (body.image !== undefined) updates.image = body.image
    if (body.linuxExperience !== undefined) updates.linuxExperience = body.linuxExperience
    if (body.primaryGoal !== undefined) updates.primaryGoal = body.primaryGoal

    await db.update(userTable).set(updates).where(eq(userTable.id, sessionUser.id))

    return c.json({
      success: true,
      message: 'Profile updated successfully',
      updatedFields: updates
    })
  })

export { profileRoutes }
