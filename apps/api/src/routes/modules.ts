import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { abilityMiddleware } from '../middleware/ability'
import { zValidator } from '@hono/zod-validator'
import { ModulePayloadSchema } from '../schemas/modules'
import { NotFoundError, ValidationError } from '../lib/errors'

import {
  getAllModules,
  getPublishedModules,
  getModuleBySlug,
  createDraftModule,
  deleteModule,
  deleteTopic,
  deleteTask,
  saveModuleFull,
} from '../services/modules'
import { ok, created, errorResponse } from '../lib/response'

import type { AppEnv } from '../types'

const publicRoutes = new Hono<AppEnv>()
  .get('/', async (c, next) => {
    const isPublishedOnly = c.req.query('published') === 'true'
    if (!isPublishedOnly) {
      return await next()
    }
    const db = c.get('db')
    const mods = await getPublishedModules(db)
    return ok(c, mods)
  })
  .get('/:slug', async (c, next) => {
    const db = c.get('db')
    const slug = c.req.param('slug')
    const mod = await getModuleBySlug(db, slug)
    if (!mod) {
      throw new NotFoundError('Module', slug)
    }
    if (!mod.isPublished) {
      return await next()
    }
    return ok(c, mod)
  })

const protectedRoutes = new Hono<AppEnv>()
  .use('*', authMiddleware)
  .use('*', abilityMiddleware)
  .get('/', async (c) => {
    const db = c.get('db')
    const ability = c.get('ability')
    const mods = await getAllModules(db, ability)
    return ok(c, mods)
  })
  .get('/:slug', async (c) => {
    const db = c.get('db')
    const ability = c.get('ability')
    const slug = c.req.param('slug')
    const mod = await getModuleBySlug(db, slug, ability)
    if (!mod) {
      throw new NotFoundError('Module', slug)
    }
    return ok(c, mod)
  })
  .post('/', async (c) => {
    const user = c.get('user')
    const db = c.get('db')
    const ability = c.get('ability')

    const newMod = await createDraftModule(db, user.id, ability)
    return created(c, newMod)
  })
  .put(
    '/:id',
    zValidator('json', ModulePayloadSchema, (result, c) => {
      if (!result.success) {
        const firstIssue = result.error.issues[0]
        const message = firstIssue?.message || 'Request validation failed'
        return errorResponse(c, 400, 'VALIDATION_ERROR', message, result.error.issues)
      }
    }),
    async (c) => {
    const user = c.get('user')
    const id = c.req.param('id')
    const body = c.req.valid('json')
    const ability = c.get('ability')

    if (body.id !== id) {
      throw new ValidationError('ID mismatch between URL and body')
    }

    const db = c.get('db')
    const result = await saveModuleFull(db, user.id, body, ability)
    return ok(c, result)
  })
  .delete('/:id', async (c) => {
    const db = c.get('db')
    const ability = c.get('ability')
    const id = c.req.param('id')

    await deleteModule(db, id, ability)
    return ok(c, { success: true })
  })
  .delete('/topics/:id', async (c) => {
    const db = c.get('db')
    const ability = c.get('ability')
    const id = c.req.param('id')

    await deleteTopic(db, id, ability)
    return ok(c, { success: true })
  })
  .delete('/tasks/:id', async (c) => {
    const db = c.get('db')
    const ability = c.get('ability')
    const id = c.req.param('id')

    await deleteTask(db, id, ability)
    return ok(c, { success: true })
  })

export const moduleRoutes = new Hono<AppEnv>()
  .route('/', publicRoutes)
  .route('/', protectedRoutes)
