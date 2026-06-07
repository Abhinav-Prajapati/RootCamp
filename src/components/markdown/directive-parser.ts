/**
 * @file directive-parser.ts
 * @description Lightweight parser for custom code-fence directive content.
 * Parses YAML-like key: value pairs and list items from directive blocks.
 * No external dependencies — pure string manipulation.
 */

export interface DirectiveMeta {
  [key: string]: string;
}

export interface DirectiveListItem {
  [key: string]: string;
}

const parseMetaCache = new Map<string, DirectiveMeta>();
const parseListCache = new Map<string, DirectiveListItem[]>();

/**
 * Parse a simple `key: value` block into a flat object.
 * Lines without a colon are collected into a `body` key.
 */
export function parseMeta(raw: string): DirectiveMeta {
  if (parseMetaCache.has(raw)) {
    return parseMetaCache.get(raw)!;
  }
  const lines = raw.trim().split('\n');
  const meta: DirectiveMeta = {};
  const bodyLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const match = trimmed.match(/^([^:]+):(.*)$/);
    if (match && match[1].length < 30) {
      const key = match[1].trim();
      const value = match[2].trim();
      // Only treat as key:value if key is a single word (no spaces)
      if (/^[a-zA-Z_-]+$/.test(key)) {
        meta[key] = value;
        continue;
      }
    }
    bodyLines.push(trimmed);
  }

  if (bodyLines.length > 0) {
    meta.body = bodyLines.join('\n');
  }

  parseMetaCache.set(raw, meta);
  return meta;
}

/**
 * Parse a YAML-like list of items:
 * ```
 * - icon: rocket
 *   title: Speed
 *   text: Fast things
 * - icon: shield
 *   title: Safety
 *   text: Safe things
 * ```
 */
export function parseList(raw: string): DirectiveListItem[] {
  if (parseListCache.has(raw)) {
    return parseListCache.get(raw)!;
  }
  const items: DirectiveListItem[] = [];
  const lines = raw.trim().split('\n');

  let current: DirectiveListItem | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // New list item starts with `-`
    if (trimmed.startsWith('- ')) {
      if (current) items.push(current);
      current = {};
      const rest = trimmed.slice(2).trim();
      const match = rest.match(/^([^:]+):(.*)$/);
      if (match) {
        current[match[1].trim()] = match[2].trim();
      }
    } else if (current) {
      // Continuation of current item
      const match = trimmed.match(/^([^:]+):(.*)$/);
      if (match) {
        current[match[1].trim()] = match[2].trim();
      }
    }
  }

  if (current) items.push(current);
  parseListCache.set(raw, items);
  return items;
}
