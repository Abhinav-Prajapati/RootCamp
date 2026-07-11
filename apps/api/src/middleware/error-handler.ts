/**
 * Global Hono error handler.
 *
 * Catches any error thrown during request handling and translates it
 * into a consistent JSON error response.
 *
 * - AppError subclasses → their statusCode + code
 * - ZodError (from @hono/zod-validator) → 400 VALIDATION_ERROR
 * - Everything else → 500 INTERNAL_ERROR (message sanitised)
 */

import type { ErrorHandler } from 'hono'
import { AppError } from '../lib/errors'
import { errorResponse } from '../lib/response'

export const globalErrorHandler: ErrorHandler = (err, c) => {
  if (err instanceof AppError) {
    return errorResponse(c, err.statusCode as any, err.code, err.message)
  }

  if (err.name === 'ZodError' && 'issues' in err) {
    return errorResponse(
      c,
      400,
      'VALIDATION_ERROR',
      'Request validation failed',
      (err as any).issues,
    )
  }

  console.error('[Unhandled Error]', {
    name: err.name,
    message: err.message,
    stack: err.stack?.split('\n').slice(0, 3).join('\n'),
  })

  return errorResponse(c, 500, 'INTERNAL_ERROR', 'Internal server error')
}

