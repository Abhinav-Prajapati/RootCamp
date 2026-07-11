import { nanoid } from 'nanoid'

/**
 * Generates a centralized, lowercase ID using nanoid.
 * Defaults to length 10 as standard across module/topic identifiers.
 */
export function generateId(length = 10): string {
  return nanoid(length).toLowerCase()
}

/**
 * Generates a prefixed ID of the specified length (e.g., "module_abc123...").
 */
export function generatePrefixedId(prefix: string, length = 10): string {
  return `${prefix}_${generateId(length)}`
}

/**
 * Generates a standard module ID.
 */
export function generateModuleId(length = 10): string {
  return generatePrefixedId('module', length)
}

/**
 * Generates a standard topic ID.
 */
export function generateTopicId(length = 10): string {
  return generatePrefixedId('topic', length)
}
