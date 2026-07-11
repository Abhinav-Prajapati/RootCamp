/**
 * Standardised API response helpers.
 *
 * Every success response returns JSON data with appropriate HTTP status.
 * Every error response follows `{ error: { code, message, details? } }`.
 */

import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

export function ok<T>(c: Context, data: T, status: ContentfulStatusCode = 200) {
  return c.json(data, status)
}

export function created<T>(
  c: Context,
  data: T,
  status: ContentfulStatusCode = 201,
) {
  return c.json(data, status)
}

export function errorResponse(
  c: Context,
  statusCode: ContentfulStatusCode,
  code: string,
  message: string,
  details?: unknown,
) {
  return c.json(
    details
      ? { error: { code, message, details } }
      : { error: { code, message } },
    statusCode,
  )
}
