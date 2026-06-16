import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { createDb } from '../db'
import { user as userTable } from '../db/auth-schema'
import { eq } from 'drizzle-orm'

type Bindings = {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
}

type Variables = {
  user: any
  session: any
}

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>()

// Apply the auth middleware to all routes in this router
app.use('/*', authMiddleware)

const profileRoutes = app
  .get('/', async (c) => {
    const sessionUser = c.get('user')
    const db = createDb(c.env.DATABASE_URL)
    
    const [dbUser] = await db.select().from(userTable).where(eq(userTable.id, sessionUser.id))
    
    if (!dbUser) {
      return c.json({ message: 'User not found' }, 404)
    }

    return c.json({ 
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        image: dbUser.image,
        createdAt: dbUser.createdAt,
        // Placeholders for future implementation
        totalXp: 0,
        userType: 'free',
        modulesCompleted: 0
      } 
    })
  })
  .patch('/', async (c) => {
    const sessionUser = c.get('user')
    const body = await c.req.json<{ name?: string, image?: string }>()

    if (body.name === undefined && body.image === undefined) {
      return c.json({ success: false, message: 'No valid fields provided for update' }, 400)
    }

    const updates: Partial<{ name: string; image: string }> = {}
    if (body.name !== undefined) updates.name = body.name
    if (body.image !== undefined) updates.image = body.image

    const db = createDb(c.env.DATABASE_URL)
    await db.update(userTable).set(updates).where(eq(userTable.id, sessionUser.id))
    
    return c.json({ 
      success: true, 
      message: 'Profile updated successfully',
      updatedFields: updates 
    })
  })

export { profileRoutes }
