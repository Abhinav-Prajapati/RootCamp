/**
 * Standardised API response helpers.
 *
 * Every success response follows `{ data, message? }`.
 * Every error  response follows `{ error: { code, message } }`.
 */

import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

export function ok<T>(c: Context, data: T, status: ContentfulStatusCode = 200) {
  return c.json({ data }, status)
}

export function created<T>(c: Context, data: T) {
  return c.json({ data }, 201)
}

export function errorResponse(
  c: Context,
  statusCode: ContentfulStatusCode,
  code: string,
  message: string,
) {
  return c.json({ error: { code, message } }, statusCode)
}
