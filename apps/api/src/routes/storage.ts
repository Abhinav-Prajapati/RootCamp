import { Hono } from 'hono'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { z } from 'zod'
import { zValidator } from '@hono/zod-validator'
import { authMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

export const storageRouter = new Hono<AppEnv>()

storageRouter.use('*', authMiddleware)

const presignedUrlSchema = z.object({
  filename: z.string().min(1),
  folder: z.string().optional(),
})

storageRouter.post('/presigned-url', zValidator('json', presignedUrlSchema), async (c) => {
  const { filename, folder } = c.req.valid('json')
  const user = c.get('user')

  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  const s3Client = new S3Client({
    region: c.env.SUPABASE_S3_REGION,
    endpoint: c.env.SUPABASE_S3_ENDPOINT,
    credentials: {
      accessKeyId: c.env.SUPABASE_S3_ACCESS_KEY,
      secretAccessKey: c.env.SUPABASE_S3_SECRET_KEY,
    },
    forcePathStyle: true,
  })

  const safeFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')

  const pathPrefix = folder ? `${folder}/${user.id}` : user.id
  const objectKey = `${pathPrefix}/${Date.now()}-${safeFilename}`

  const command = new PutObjectCommand({
    Bucket: 'avatars',
    Key: objectKey,
  })

  try {
    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 })

    const baseUrl = c.env.SUPABASE_S3_ENDPOINT.replace(/\/s3$/, '')
    const publicUrl = `${baseUrl}/object/public/avatars/${objectKey}`

    return c.json({
      presignedUrl,
      publicUrl,
    })
  } catch (error) {
    console.error('Error generating presigned URL:', error)
    return c.json({ error: 'Failed to generate presigned URL' }, 500)
  }
})
