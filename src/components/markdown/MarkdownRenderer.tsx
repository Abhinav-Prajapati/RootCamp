import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeMirror from '@uiw/react-codemirror';
import { StreamLanguage } from '@codemirror/language';
import type { Extension } from '@codemirror/state';

import { shell } from '@codemirror/legacy-modes/mode/shell';
import { javascript } from '@codemirror/legacy-modes/mode/javascript';
import { python } from '@codemirror/legacy-modes/mode/python';

import { CardGrid } from './components/CardGrid';
import { ConceptRow } from './components/ConceptRow';
import { Callout } from './components/Callout';
import { CustomImage } from './components/CustomImage';
import { LayoutGrid } from './components/LayoutGrid';

interface MarkdownRendererProps {
  content: string;
}

/** Custom directive language identifiers */
const DIRECTIVE_LANGUAGES = new Set(['cards', 'concepts', 'callout', 'image', 'layout']);

const langExtCache = new Map<string, Extension[]>();

const getLanguageExtension = (lang: string): Extension[] => {
  if (langExtCache.has(lang)) return langExtCache.get(lang)!;
  let ext: Extension[] = [];
  switch (lang) {
    case 'bash':
    case 'sh':
    case 'shell':
      ext = [StreamLanguage.define(shell)];
      break;
    case 'js':
    case 'javascript':
    case 'jsx':
      ext = [StreamLanguage.define(javascript)];
      break;
    case 'python':
    case 'py':
      ext = [StreamLanguage.define(python)];
      break;
  }
  langExtCache.set(lang, ext);
  return ext;
};

const renderMarkdownCallback = (md: string) => <MarkdownRenderer content={md} />;

/**
 * Route a custom directive to its corresponding component.
 * Returns null if the language is not a recognized directive.
 */
function renderDirective(language: string, content: string): React.ReactNode | null {
  switch (language) {
    case 'cards':
      return <CardGrid content={content} renderMarkdown={renderMarkdownCallback} />;
    case 'concepts':
      return <ConceptRow content={content} renderMarkdown={renderMarkdownCallback} />;
    case 'callout':
      return <Callout content={content} renderMarkdown={renderMarkdownCallback} />;
    case 'image':
      return <CustomImage content={content} />;
    case 'layout':
      return <LayoutGrid content={content} renderMarkdown={renderMarkdownCallback} />;
    default:
      return null;
  }
}

const markdownComponents: Components = {
  // Give main headings the Orbitron sci-fi font
  h1: ({ node, children, ...props }: any) => <h1 className="text-3xl font-orbitron font-semibold text-white mt-6 mb-4 tracking-wide" {...props}>{children}</h1>,
  h2: ({ node, children, ...props }: any) => <h2 className="text-2xl font-orbitron font-semibold text-cyan-50 mt-5 mb-3 tracking-wide" {...props}>{children}</h2>,
  h3: ({ node, children, ...props }: any) => <h3 className="text-xl font-orbitron font-semibold text-cyan-100 mt-4 mb-2" {...props}>{children}</h3>,
  h4: ({ node, children, ...props }: any) => <h4 className="text-lg font-orbitron font-semibold text-cyan-100 mt-3 mb-2" {...props}>{children}</h4>,
  h5: ({ node, children, ...props }: any) => <h5 className="text-base font-orbitron font-semibold text-cyan-200 mt-2 mb-1" {...props}>{children}</h5>,
  h6: ({ node, children, ...props }: any) => <h6 className="text-sm font-orbitron font-semibold text-cyan-200 mt-2 mb-1" {...props}>{children}</h6>,
  p: ({ node, children, ...props }: any) => <p className="font-dm-sans text-[16px] text-cyan-100/80 leading-relaxed mb-4" {...props}>{children}</p>,
  strong: ({ node, children, ...props }: any) => <strong className="font-semibold text-cyan-50" {...props}>{children}</strong>,
  em: ({ node, children, ...props }: any) => <em className="italic text-cyan-100/70" {...props}>{children}</em>,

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
        <div className=" border border-cyan-900/50 overflow-hidden bg-[#0a0e17] my-4">
          <CodeMirror
            value={rawContent}
            theme="dark"
            extensions={getLanguageExtension(language)}
            editable={false}
            basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: false }}
            // Apply JetBrains Mono to CodeMirror
            style={{ fontSize: '16px', fontFamily: '"JetBrains Mono", monospace' }}
          />
        </div>
      );
    }

    // Use the tailwind font-mono class mapped to JetBrains
    return inline ? (
      <code className="font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/30 px-1.5 py-0.5 rounded-none text-[16px]" {...props}>
        {children}
      </code>
    ) : (
      <code className="font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/30 px-1.5 py-0.5 rounded-none text-[16px]" {...props}>
        {children}
      </code>
    );
  },

  ul: ({ node, children, ...props }: any) => <ul className="font-dm-sans list-disc list-outside mb-4 space-y-1.5 ml-5 text-[16px]" {...props}>{children}</ul>,
  ol: ({ node, children, ...props }: any) => <ol className="font-dm-sans list-decimal list-outside mb-4 space-y-1.5 ml-5 text-[16px]" {...props}>{children}</ol>,
  li: ({ node, children, ...props }: any) => <li className="font-dm-sans text-[16px] text-cyan-100/80 marker:text-cyan-600 [&>p]:inline" {...props}>{children}</li>,
  blockquote: ({ node, children, ...props }: any) => (
    <blockquote className="font-dm-sans text-[16px] border-l-4 border-cyan-600 pl-4 italic text-cyan-100/60 my-4 bg-cyan-950/20 py-3 pr-4 rounded-r [&>p:last-child]:mb-0" {...props}>{children}</blockquote>
  ),
  a: ({ node, children, ...props }: any) => <a className="font-dm-sans text-[16px] text-cyan-400 hover:text-cyan-300 underline underline-offset-2" {...props}>{children}</a>,
  hr: () => <hr className="my-6 border-cyan-900/50" />,
  table: ({ node, ...props }: any) => <div className="overflow-x-auto my-4"><table className="w-full text-left border-collapse" {...props} /></div>,
  thead: ({ node, ...props }: any) => <thead className="bg-cyan-950/50 border-b border-cyan-800/50" {...props} />,
  tbody: ({ node, ...props }: any) => <tbody className="divide-y divide-cyan-900/30" {...props} />,
  tr: ({ node, ...props }: any) => <tr className="hover:bg-cyan-950/20 transition-colors" {...props} />,
  th: ({ node, ...props }: any) => <th className="font-dm-sans px-4 py-3 font-semibold text-cyan-50 text-[16px]" {...props} />,
  td: ({ node, ...props }: any) => <td className="font-dm-sans px-4 py-3 text-cyan-100/80 text-[16px]" {...props} />,
};

const remarkPluginsList = [remarkGfm];

export const MarkdownRenderer = React.memo(function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <ReactMarkdown
      remarkPlugins={remarkPluginsList}
      components={markdownComponents}
    >
      {content}
    </ReactMarkdown>
  );
});