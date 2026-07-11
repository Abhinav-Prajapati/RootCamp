import { Hono } from 'hono'
import { z } from 'zod'
import { zValidator } from '@hono/zod-validator'
import { authMiddleware } from '../middleware/auth'
import { StorageService } from '../services/storage.service'
import { ok } from '../lib/response'
import type { AppEnv } from '../types'

export const storageRouter = new Hono<AppEnv>()

storageRouter.use('*', authMiddleware)

const presignedUrlSchema = z.object({
  filename: z.string().min(1, 'Filename is required').max(255),
  folder: z.string().max(100).optional(),
})

storageRouter.post('/presigned-url', zValidator('json', presignedUrlSchema), async (c) => {
  const { filename, folder } = c.req.valid('json')
  const user = c.get('user')

  const { presignedUrl, publicUrl } = await StorageService.generatePresignedUploadUrl(c.env, {
    userId: user.id,
    filename,
    folder,
  })

  return ok(c, {
    presignedUrl,
    publicUrl,
  })
})

