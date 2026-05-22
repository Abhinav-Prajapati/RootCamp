import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeMirror from '@uiw/react-codemirror';
import { StreamLanguage } from '@codemirror/language';
import type { Extension } from '@codemirror/state';

import { shell } from '@codemirror/legacy-modes/mode/shell';
import { javascript } from '@codemirror/legacy-modes/mode/javascript';
import { python } from '@codemirror/legacy-modes/mode/python';

import { CardGrid, ConceptRow, Callout, CustomImage, LayoutGrid } from './components';

interface MarkdownRendererProps {
  content: string;
}

/** Custom directive language identifiers */
const DIRECTIVE_LANGUAGES = new Set(['cards', 'concepts', 'callout', 'image', 'layout']);

const getLanguageExtension = (lang: string): Extension[] => {
  switch (lang) {
    case 'bash':
    case 'sh':
    case 'shell':
      return [StreamLanguage.define(shell)];
    case 'js':
    case 'javascript':
    case 'jsx':
      return [StreamLanguage.define(javascript)];
    case 'python':
    case 'py':
      return [StreamLanguage.define(python)];
    default:
      return [];
  }
};

/**
 * Route a custom directive to its corresponding component.
 * Returns null if the language is not a recognized directive.
 */
function renderDirective(language: string, content: string): React.ReactNode | null {
  switch (language) {
    case 'cards':
      return <CardGrid content={content} />;
    case 'concepts':
      return <ConceptRow content={content} />;
    case 'callout':
      return <Callout content={content} />;
    case 'image':
      return <CustomImage content={content} />;
    case 'layout':
      return <LayoutGrid content={content} renderMarkdown={(md) => <MarkdownRenderer content={md} />} />;
    default:
      return null;
  }
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        // Give main headings the Orbitron sci-fi font
        h1: ({ node, ...props }: any) => <h1 className="text-3xl font-orbitron font-semibold text-white mt-6 mb-4 tracking-wide" {...props} />,
        h2: ({ node, ...props }: any) => <h2 className="text-2xl font-orbitron font-semibold text-cyan-50 mt-5 mb-3 tracking-wide" {...props} />,
        h3: ({ node, ...props }: any) => <h3 className="text-xl font-orbitron font-semibold text-cyan-100 mt-4 mb-2" {...props} />,
        h4: ({ node, ...props }: any) => <h4 className="text-lg font-orbitron font-semibold text-cyan-100 mt-3 mb-2" {...props} />,
        h5: ({ node, ...props }: any) => <h5 className="text-base font-orbitron font-semibold text-cyan-200 mt-2 mb-1" {...props} />,
        h6: ({ node, ...props }: any) => <h6 className="text-sm font-orbitron font-semibold text-cyan-200 mt-2 mb-1" {...props} />,
        p: ({ node, ...props }: any) => <p className="font-dm-sans text-[16px] text-cyan-100/80 leading-relaxed mb-4" {...props} />,
        strong: ({ node, ...props }: any) => <strong className="font-semibold text-cyan-50" {...props} />,
        em: ({ node, ...props }: any) => <em className="italic text-cyan-100/70" {...props} />,

        pre: ({ children }: any) => (
          <div className="">
            {children}
          </div>
        ),

        code: ({ node, inline, className, children, ...props }: any) => {
          const match = /language-(\w+)/.exec(className || '');
          const language = match ? match[1] : '';
          const rawContent = String(children).replace(/\n$/, '');

          // Custom directive handling
          if (!inline && DIRECTIVE_LANGUAGES.has(language)) {
            return renderDirective(language, rawContent);
          }

          // If it's a block code snippet
          if (!inline && match) {
            return (
              <div className="rounded border border-cyan-900/50 overflow-hidden bg-[#0a0e17]">
                <CodeMirror
                  value={rawContent}
                  theme="dark"
                  extensions={getLanguageExtension(language)}
                  editable={false}
                  basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: false }}
                  // Apply JetBrains Mono to CodeMirror
                  style={{ fontSize: '14px', fontFamily: '"JetBrains Mono", monospace' }}
                />
              </div>
            );
          }

          // Use the tailwind font-mono class mapped to JetBrains
          return inline ? (
            <code className="font-mono text-cyan-300 bg-cyan-950/50 border border-cyan-800/30 px-1.5 py-0.5 rounded text-[13px]" {...props}>
              {children}
            </code>
          ) : (
            <code className="font-mono text-cyan-300 bg-cyan-950/50 border border-cyan-800/30 px-1.5 py-0.5 rounded-md text-[13px]" {...props}>
              {children}
            </code>
          );
        },

        ul: ({ node, ...props }: any) => <ul className="font-dm-sans list-disc list-outside mb-4 space-y-1.5 ml-5 text-[16px]" {...props} />,
        ol: ({ node, ...props }: any) => <ol className="font-dm-sans list-decimal list-outside mb-4 space-y-1.5 ml-5 text-[16px]" {...props} />,
        li: ({ node, ...props }: any) => <li className="font-dm-sans text-[16px] text-cyan-100/80 marker:text-cyan-600 [&>p]:inline" {...props} />,
        blockquote: ({ node, ...props }: any) => (
          <blockquote className="font-dm-sans text-[16px] border-l-4 border-cyan-600 pl-4 italic text-cyan-100/60 my-4 bg-cyan-950/20 py-2 pr-4 rounded-r" {...props} />
        ),
        a: ({ node, ...props }: any) => <a className="font-dm-sans text-[16px] text-cyan-400 hover:text-cyan-300 underline underline-offset-2" {...props} />,
        hr: () => <hr className="my-6 border-cyan-900/50" />,
        table: ({ node, ...props }: any) => <div className="overflow-x-auto my-4"><table className="w-full text-left border-collapse" {...props} /></div>,
        thead: ({ node, ...props }: any) => <thead className="bg-cyan-950/50 border-b border-cyan-800/50" {...props} />,
        tbody: ({ node, ...props }: any) => <tbody className="divide-y divide-cyan-900/30" {...props} />,
        tr: ({ node, ...props }: any) => <tr className="hover:bg-cyan-950/20 transition-colors" {...props} />,
        th: ({ node, ...props }: any) => <th className="font-dm-sans px-4 py-3 font-semibold text-cyan-50 text-[16px]" {...props} />,
        td: ({ node, ...props }: any) => <td className="font-dm-sans px-4 py-3 text-cyan-100/80 text-[16px]" {...props} />,
      }}
    >
      {content}
    </ReactMarkdown>
  );
}