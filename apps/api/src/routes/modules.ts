import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { createDb } from '@rootcamp/db'
import {
  getAllModules,
  getPublishedModules,
  getModuleBySlug,
  createDraftModule,
  deleteModule,
  deleteTopic,
  deleteTask,
  saveModuleFull
} from '../services/modules'

type Env = {
  Bindings: {
    DATABASE_URL: string
  }
}

export const moduleRoutes = new Hono<Env>()
  .get('/', async (c) => {
    try {
      const db = createDb(c.env.DATABASE_URL)
      const isPublishedOnly = c.req.query('published') === 'true'
      const mods = isPublishedOnly 
        ? await getPublishedModules(db)
        : await getAllModules(db)
      return c.json(mods)
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .get('/:slug', async (c) => {
    try {
      const db = createDb(c.env.DATABASE_URL)
      const slug = c.req.param('slug')
      const mod = await getModuleBySlug(db, slug)
      if (!mod) {
        return c.json({ message: 'Module not found' }, 404)
      }
      return c.json(mod)
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  // Protected routes below
  .use('*', authMiddleware)
  .post('/', async (c) => {
    try {
      const user = c.get('user')
      const db = createDb(c.env.DATABASE_URL)
      const newMod = await createDraftModule(db, user.id)
      return c.json(newMod)
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .put('/:id', async (c) => {
    try {
      const user = c.get('user')
      const id = c.req.param('id')
      const body = await c.req.json()
      
      if (body.id !== id) {
        return c.json({ message: 'ID mismatch' }, 400)
      }

      const db = createDb(c.env.DATABASE_URL)
      const result = await saveModuleFull(db, user.id, body)
      return c.json(result)
    } catch (e: any) {
      if (e.message === 'Forbidden') return c.json({ message: 'Forbidden' }, 403)
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .delete('/:id', async (c) => {
    try {
      const user = c.get('user')
      const db = createDb(c.env.DATABASE_URL)
      const id = c.req.param('id')
      await deleteModule(db, id, user.id)
      return c.json({ success: true })
    } catch (e: any) {
      if (e.message === 'Forbidden') return c.json({ message: 'Forbidden' }, 403)
      if (e.message === 'Module not found') return c.json({ message: 'Not Found' }, 404)
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .delete('/topics/:id', async (c) => {
    try {
      const user = c.get('user')
      const db = createDb(c.env.DATABASE_URL)
      const id = c.req.param('id')
      await deleteTopic(db, id, user.id)
      return c.json({ success: true })
    } catch (e: any) {
      if (e.message === 'Forbidden') return c.json({ message: 'Forbidden' }, 403)
      if (e.message === 'Topic not found' || e.message === 'Module not found') return c.json({ message: 'Not Found' }, 404)
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .delete('/tasks/:id', async (c) => {
    try {
      const user = c.get('user')
      const db = createDb(c.env.DATABASE_URL)
      const id = c.req.param('id')
      await deleteTask(db, id, user.id)
      return c.json({ success: true })
    } catch (e: any) {
      if (e.message === 'Forbidden') return c.json({ message: 'Forbidden' }, 403)
      if (e.message === 'Task not found' || e.message === 'Topic not found' || e.message === 'Module not found') return c.json({ message: 'Not Found' }, 404)
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
