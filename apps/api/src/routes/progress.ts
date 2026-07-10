import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { abilityMiddleware } from '../middleware/ability'
import { zValidator } from '@hono/zod-validator'

import { CompleteTaskSchema } from '../schemas/progress'
import { ForbiddenError, ValidationError } from '../lib/errors'

import { completeTask, completeTopic, getUserTaskProgress, getUserTopicProgress } from '../services/progress'

import type { AppEnv } from '../types'

export const progressRoutes = new Hono<AppEnv>()
  .use('*', authMiddleware)
  .use('*', abilityMiddleware)
  .get('/user/tasks', async (c) => {
    const currentUser = c.get('user')
    const db = c.get('db')
    const progressMap = await getUserTaskProgress(db, currentUser.id)
    return c.json(progressMap)
  })
  .get('/user/topics', async (c) => {
    const currentUser = c.get('user')
    const db = c.get('db')
    const progressMap = await getUserTopicProgress(db, currentUser.id)
    return c.json(progressMap)
  })
  .post('/task/:taskId/complete', zValidator('json', CompleteTaskSchema), async (c) => {
    const currentUser = c.get('user')
    const ability = c.get('ability')
    const taskId = c.req.param('taskId')
    const body = c.req.valid('json')

    if (!taskId) {
      throw new ValidationError('Task ID is required')
    }

    if (ability.cannot('create', {
      kind: 'TaskProgress',
      userId: currentUser.id,
      taskId,
      status: body.status,
      completedAt: new Date()
    })) {
      throw new ForbiddenError()
    }

    const db = c.get('db')
    const result = await completeTask(db, currentUser.id, taskId, body.status)
    return c.json(result)
  })
  .post('/topic/:topicId/complete', async (c) => {
    const currentUser = c.get('user')
    const ability = c.get('ability')
    const topicId = c.req.param('topicId')

    if (!topicId) {
      throw new ValidationError('Topic ID is required')
    }

    if (ability.cannot('create', {
      kind: 'TopicProgress',
      userId: currentUser.id,
      topicId,
      status: 'completed',
      completedAt: new Date()
    })) {
      throw new ForbiddenError()
    }

    const db = c.get('db')
    const result = await completeTopic(db, currentUser.id, topicId)
    return c.json(result)
  })
