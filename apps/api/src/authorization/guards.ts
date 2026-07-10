import { ForbiddenError as CaslForbiddenError } from '@casl/ability'
import { ForbiddenError } from '../lib/errors'
import type { AppAbility } from './abilities'
import type { AppSubjects } from './subjects'

/**
 * Checks if the given ability allows action on subject.
 * Throws ForbiddenError if unauthorized.
 */
export function authorize(
  ability: AppAbility,
  action: 'create' | 'read' | 'update' | 'delete' | 'manage',
  subject: AppSubjects
): void {
  if (ability.cannot(action, subject)) {
    throw new ForbiddenError()
  }
}
