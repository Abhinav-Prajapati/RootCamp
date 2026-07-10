import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { abilityMiddleware } from '../middleware/ability'
import { zValidator } from '@hono/zod-validator'
import { ModulePayloadSchema } from '../schemas/modules'
import { NotFoundError, ForbiddenError, ValidationError } from '../lib/errors'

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
    const db = c.get('db')
    const isPublishedOnly = c.req.query('published') === 'true'
    const mods = isPublishedOnly
      ? await getPublishedModules(db)
      : await getAllModules(db)
    return c.json(mods)
  })
  .get('/:slug', async (c) => {
    const db = c.get('db')
    const slug = c.req.param('slug')
    const mod = await getModuleBySlug(db, slug)
    if (!mod) {
      throw new NotFoundError('Module', slug)
    }
    return c.json(mod)
  })

const protectedRoutes = new Hono<AppEnv>()
  .use('*', authMiddleware)
  .use('*', abilityMiddleware)
  .post('/', async (c) => {
    const user = c.get('user')
    const db = c.get('db')
    const ability = c.get('ability')

    if (ability.cannot('create', 'Module')) {
      throw new ForbiddenError()
    }

    const newMod = await createDraftModule(db, user.id)
    return c.json(newMod)
  })
  .put('/:id', zValidator('json', ModulePayloadSchema), async (c) => {
    const user = c.get('user')
    const id = c.req.param('id')
    const body = c.req.valid('json')
    const ability = c.get('ability')

    if (body.id !== id) {
      throw new ValidationError('ID mismatch between URL and body')
    }

    const db = c.get('db')

    const mod = await getModuleById(db, id)
    if (mod) {
      if (ability.cannot('update', { ...mod, kind: 'Module' })) {
        throw new ForbiddenError()
      }
    } else {
      if (ability.cannot('create', 'Module')) {
        throw new ForbiddenError()
      }
    }

    const result = await saveModuleFull(db, user.id, body)
    return c.json(result)
  })
  .delete('/:id', async (c) => {
    const db = c.get('db')
    const ability = c.get('ability')
    const id = c.req.param('id')

    const mod = await getModuleById(db, id)
    if (!mod) throw new NotFoundError('Module', id)

    if (ability.cannot('delete', { ...mod, kind: 'Module' })) {
      throw new ForbiddenError()
    }

    await deleteModule(db, id)
    return c.json({ success: true })
  })
  .delete('/topics/:id', async (c) => {
    const db = c.get('db')
    const ability = c.get('ability')
    const id = c.req.param('id')

    const topic = await getTopicById(db, id)
    if (!topic) throw new NotFoundError('Topic', id)

    if (ability.cannot('delete', { ...topic, kind: 'Topic' })) {
      throw new ForbiddenError()
    }

    await deleteTopic(db, id)
    return c.json({ success: true })
  })
  .delete('/tasks/:id', async (c) => {
    const db = c.get('db')
    const ability = c.get('ability')
    const id = c.req.param('id')

    const task = await getTaskById(db, id)
    if (!task) throw new NotFoundError('Task', id)

    const topic = await getTopicById(db, task.topicId)
    if (!topic) throw new NotFoundError('Topic', task.topicId)

    // Permission to update the topic grants permission to delete its tasks
    if (ability.cannot('update', { ...topic, kind: 'Topic' })) {
      throw new ForbiddenError()
    }

    await deleteTask(db, id)
    return c.json({ success: true })
  })

export const moduleRoutes = new Hono<AppEnv>()
  .route('/', publicRoutes)
  .route('/', protectedRoutes)
