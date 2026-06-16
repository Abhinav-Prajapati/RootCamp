import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { createDb } from '@rootcamp/db'
import { completeTask, completeTopic, getUserTaskProgress, getUserTopicProgress } from '../services/progress'

type Env = {
  Bindings: {
    DATABASE_URL: string
    BETTER_AUTH_SECRET: string
  }
}

export const progressRoutes = new Hono<Env>()
  .use('*', authMiddleware)
  .get('/user/tasks', async (c) => {
    const currentUser = c.get('user')
    try {
      const db = createDb(c.env.DATABASE_URL)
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
      const db = createDb(c.env.DATABASE_URL)
      const progressMap = await getUserTopicProgress(db, currentUser.id)
      return c.json(progressMap)
    } catch (e: any) {
      console.error(e)
      return c.json({ message: 'Internal server error' }, 500)
    }
  })
  .post('/task/:taskId/complete', async (c) => {
    const currentUser = c.get('user')
    const taskId = c.req.param('taskId')
    
    if (!taskId) {
      return c.json({ success: false, message: 'Task ID is required' }, 400)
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
      const db = createDb(c.env.DATABASE_URL)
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
    const topicId = c.req.param('topicId')
    
    if (!topicId) {
      return c.json({ success: false, message: 'Topic ID is required' }, 400)
    }

    try {
      const db = createDb(c.env.DATABASE_URL)
      const result = await completeTopic(db, currentUser.id, topicId)
      return c.json(result)
    } catch (e: any) {
      console.error(e)
      return c.json({ success: false, message: 'Internal server error' }, 500)
    }
  })
