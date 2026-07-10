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

export const globalErrorHandler: ErrorHandler = (err, c) => {
  if (err instanceof AppError) {
    return c.json(
      { error: { code: err.code, message: err.message } },
      err.statusCode as any,
    )
  }

  if (err.name === 'ZodError' && 'issues' in err) {
    return c.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: (err as any).issues,
        },
      },
      400,
    )
  }

  console.error('[Unhandled Error]', {
    name: err.name,
    message: err.message,
    stack: err.stack?.split('\n').slice(0, 3).join('\n'),
  })

  return c.json(
    { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
    500,
  )
}
