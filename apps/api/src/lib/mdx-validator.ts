import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import { visit } from 'unist-util-visit';

export interface MdxValidationResult {
  valid: boolean;
  errors: string[];
}

const DISALLOWED_TAGS = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'style',
  'link',
  'base',
  'meta',
]);

/**
 * Server-side MDX AST Validator
 * Parses MDX content into an AST and detects disallowed expressions,
 * ESM import/export statements, or dangerous HTML/JSX tags.
 */
export function validateMdxOnServer(content?: string | null): MdxValidationResult {
  if (!content || content.trim() === '') {
    return { valid: true, errors: [] };
  }

  const errors: string[] = [];

  try {
    const ast = unified().use(remarkParse).use(remarkMdx).parse(content);

    visit(ast, (node: any) => {
      // 1. Disallow MDX ESM statements: `import x from '...'` or `export const x = ...`
      if (node.type === 'mdxjsEsm') {
        errors.push('Disallowed import/export statement detected in MDX content.');
      }

      // 2. Disallow MDX JS expressions: `{alert(1)}` or flow/text expressions
      if (node.type === 'mdxTextExpression' || node.type === 'mdxFlowExpression') {
        errors.push(`Disallowed executable JavaScript expression detected: {${node.value}}`);
      }

      // 3. Disallow dangerous JSX/HTML elements and event handler attributes
      if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
        const tagName = node.name?.toLowerCase();
        if (tagName && DISALLOWED_TAGS.has(tagName)) {
          errors.push(`Disallowed HTML tag detected: <${node.name}>`);
        }

        if (Array.isArray(node.attributes)) {
          for (const attr of node.attributes) {
            if (attr.type === 'mdxJsxAttribute' && typeof attr.name === 'string') {
              const attrName = attr.name.toLowerCase();
              if (attrName.startsWith('on')) {
                errors.push(`Disallowed event handler attribute detected: ${attr.name}`);
              }
              if (
                typeof attr.value === 'string' &&
                attr.value.toLowerCase().includes('javascript:')
              ) {
                errors.push(`Disallowed javascript: URI detected in attribute: ${attr.name}`);
              }
            }
          }
        }
      }
    });
  } catch (err: any) {
    errors.push(`MDX syntax error: ${err.message}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
