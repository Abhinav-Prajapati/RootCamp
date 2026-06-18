import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { abilityMiddleware } from '../middleware/ability'
import { zValidator } from '@hono/zod-validator'
import { ModulePayloadSchema } from '../schemas/modules'

import {
  getAllModules,
  getPublishedModules,
  getModuleBySlug,
  createDraftModule,
  deleteModule,
  deleteTopic,
  deleteTask,
  saveModuleFull,
  getModuleById,
  getTopicById,
  getTaskById
} from '../services/modules'

import type { AppEnv } from '../types'

const publicRoutes = new Hono<AppEnv>()
  .get('/', async (c) => {
    try {
      const db = c.get('db')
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
      const db = c.get('db')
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

const protectedRoutes = new Hono<AppEnv>()
  .use('*', authMiddleware)
  .use('*', abilityMiddleware)
  .post('/', async (c) => {
    try {
      const user = c.get('user')
      const db = c.get('db')
      const ability = c.get('ability')

      if (ability.cannot('create', 'Module')) {
        return c.json({ message: 'Forbidden' }, 403)
      }

      const newMod = await createDraftModule(db, user.id)
      return c.json(newMod)
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .put('/:id', zValidator('json', ModulePayloadSchema), async (c) => {
    try {
      const user = c.get('user')
      const id = c.req.param('id')
      const body = c.req.valid('json')
      const ability = c.get('ability')

      if (body.id !== id) {
        return c.json({ message: 'ID mismatch' }, 400)
      }

      const db = c.get('db')

      const mod = await getModuleById(db, id)
      if (mod) {
        if (ability.cannot('update', { ...mod, kind: 'Module' })) {
          return c.json({ message: 'Forbidden' }, 403)
        }
      } else {
        if (ability.cannot('create', 'Module')) {
          return c.json({ message: 'Forbidden' }, 403)
        }
      }

      const result = await saveModuleFull(db, user.id, body)
      return c.json(result)
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .delete('/:id', async (c) => {
    try {
      const db = c.get('db')
      const ability = c.get('ability')
      const id = c.req.param('id')

      const mod = await getModuleById(db, id)
      if (!mod) return c.json({ message: 'Not Found' }, 404)

      if (ability.cannot('delete', { ...mod, kind: 'Module' })) {
        return c.json({ message: 'Forbidden' }, 403)
      }

      await deleteModule(db, id)
      return c.json({ success: true })
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .delete('/topics/:id', async (c) => {
    try {
      const db = c.get('db')
      const ability = c.get('ability')
      const id = c.req.param('id')

      const topic = await getTopicById(db, id)
      if (!topic) return c.json({ message: 'Not Found' }, 404)

      if (ability.cannot('delete', { ...topic, kind: 'Topic' })) {
        return c.json({ message: 'Forbidden' }, 403)
      }

      await deleteTopic(db, id)
      return c.json({ success: true })
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .delete('/tasks/:id', async (c) => {
    try {
      const db = c.get('db')
      const ability = c.get('ability')
      const id = c.req.param('id')

      const task = await getTaskById(db, id)
      if (!task) return c.json({ message: 'Not Found' }, 404)

      const topic = await getTopicById(db, task.topicId)
      if (!topic) return c.json({ message: 'Not Found' }, 404)

      // Permission to update the topic grants permission to delete its tasks
      if (ability.cannot('update', { ...topic, kind: 'Topic' })) {
        return c.json({ message: 'Forbidden' }, 403)
      }

      await deleteTask(db, id)
      return c.json({ success: true })
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })

export const moduleRoutes = new Hono<AppEnv>()
  .route('/', publicRoutes)
  .route('/', protectedRoutes)
