import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export type StorageConfig = {
  SUPABASE_S3_REGION: string
  SUPABASE_S3_ENDPOINT: string
  SUPABASE_S3_ACCESS_KEY: string
  SUPABASE_S3_SECRET_KEY: string
}

export type GeneratePresignedUrlOptions = {
  userId: string
  filename: string
  folder?: string
  bucket?: string
  expiresIn?: number
}

export type PresignedUrlResult = {
  presignedUrl: string
  publicUrl: string
  objectKey: string
}

export function createS3Client(config: StorageConfig): S3Client {
  return new S3Client({
    region: config.SUPABASE_S3_REGION,
    endpoint: config.SUPABASE_S3_ENDPOINT,
    credentials: {
      accessKeyId: config.SUPABASE_S3_ACCESS_KEY,
      secretAccessKey: config.SUPABASE_S3_SECRET_KEY,
    },
    forcePathStyle: true,
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  })
}

export function constructObjectKey(userId: string, filename: string, folder?: string): string {
  const safeFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
  const pathPrefix = folder ? `${folder}/${userId}` : userId
  return `${pathPrefix}/${Date.now()}-${safeFilename}`
}

export function getPublicUrl(endpoint: string, bucket: string, objectKey: string): string {
  if (/\/s3\/?$/.test(endpoint)) {
    const baseUrl = endpoint.replace(/\/s3\/?$/, '')
    return `${baseUrl}/object/public/${bucket}/${objectKey}`
  }
  return `${endpoint.replace(/\/$/, '')}/${bucket}/${objectKey}`
}

export async function generatePresignedUploadUrl(
  config: StorageConfig,
  options: GeneratePresignedUrlOptions
): Promise<PresignedUrlResult> {
  const bucket = options.bucket ?? 'avatars'
  const expiresIn = options.expiresIn ?? 3600

  const s3Client = createS3Client(config)
  const objectKey = constructObjectKey(options.userId, options.filename, options.folder)

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
  })

  const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn })
  const publicUrl = getPublicUrl(config.SUPABASE_S3_ENDPOINT, bucket, objectKey)

  return {
    presignedUrl,
    publicUrl,
    objectKey,
  }
}

export const StorageService = {
  createS3Client,
  constructObjectKey,
  getPublicUrl,
  generatePresignedUploadUrl,
}
