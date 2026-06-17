import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { abilityMiddleware } from '../middleware/ability'

import { completeTask, completeTopic, getUserTaskProgress, getUserTopicProgress } from '../services/progress'

import type { AppEnv } from '../types'

export const progressRoutes = new Hono<AppEnv>()
  .use('*', authMiddleware)
  .use('*', abilityMiddleware)
  .get('/user/tasks', async (c) => {
    const currentUser = c.get('user')
    try {
      const db = c.get('db')
      const progressMap = await getUserTaskProgress(db, currentUser.id)
      return c.json(progressMap)
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .get('/user/topics', async (c) => {
    const currentUser = c.get('user')
    try {
      const db = c.get('db')
      const progressMap = await getUserTopicProgress(db, currentUser.id)
      return c.json(progressMap)
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .post('/task/:taskId/complete', async (c) => {
    const currentUser = c.get('user')
    const ability = c.get('ability')
    const taskId = c.req.param('taskId')

    if (!taskId) {
      return c.json({ success: false, message: 'Task ID is required' }, 400)
    }

    if (ability.cannot('create', {
      kind: 'TaskProgress',
      userId: currentUser.id,
      taskId,
      status: 'passed',
      completedAt: new Date()
    })) {
      return c.json({ message: 'Forbidden' }, 403)
    }

    // Accept optional status from body, default to 'passed'
    let status: 'passed' | 'failed' = 'passed'
    try {
      const body = await c.req.json()
      if (body.status === 'failed') {
        status = 'failed'
      }
    } catch {
      // No body or invalid JSON — default to 'passed'
    }

    try {
      const db = c.get('db')
      const result = await completeTask(db, currentUser.id, taskId, status)
      return c.json(result)
    } catch (e: any) {
      if (e.message === 'Task not found') {
        return c.json({ success: false, message: e.message }, 404)
      }
      console.error(e)
      return c.json({ success: false, message: 'Internal server error' }, 500)
    }
  })
  .post('/topic/:topicId/complete', async (c) => {
    const currentUser = c.get('user')
    const ability = c.get('ability')
    const topicId = c.req.param('topicId')

    if (!topicId) {
      return c.json({ success: false, message: 'Topic ID is required' }, 400)
    }

    if (ability.cannot('create', {
      kind: 'TopicProgress',
      userId: currentUser.id,
      topicId,
      status: 'completed',
      completedAt: new Date()
    })) {
      return c.json({ message: 'Forbidden' }, 403)
    }

    try {
      const db = c.get('db')
      const result = await completeTopic(db, currentUser.id, topicId)
      return c.json(result)
    } catch (e: any) {
      console.error(e)
      return c.json({ success: false, message: 'Internal server error' }, 500)
    }
  })
