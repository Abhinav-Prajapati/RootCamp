import React, { useState, useEffect } from "react";
import * as runtime from 'react/jsx-runtime';
import { evaluate } from '@mdx-js/mdx';
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { AlertCircle, Terminal as TerminalIcon, Check, Copy } from "lucide-react";
import { Tree } from "@/components/ui/file-tree";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export interface MarkdownRendererProps {
  content: string;
}

const CodeBlockComponent = ({ code, language }: { code: string; language: string }) => {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-indigo-500/20 overflow-hidden bg-black/40 backdrop-blur-sm rounded-lg my-4 shadow-[0_0_15px_rgba(99,102,241,0.05)] relative group">
      <div className="bg-indigo-500/10 px-4 py-1 border-b border-indigo-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-[11px] font-mono text-indigo-300">{language}</span>
        </div>
        <button
          onClick={handleCopy}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-300 hover:text-indigo-100 flex items-center gap-1.5 text-[10px] uppercase tracking-wider bg-indigo-500/20 hover:bg-indigo-500/40 px-2 py-1 rounded-md cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'bash'}
        style={vscDarkPlus as any}
        customStyle={{
          margin: 0,
          background: 'transparent',
          padding: '1rem',
          fontSize: '0.875rem'
        }}
        showLineNumbers={true}
        lineNumberStyle={{
          minWidth: '2.5rem',
          paddingRight: '1rem',
          color: 'rgba(99, 102, 241, 0.4)',
          textAlign: 'right'
        }}
      >
        {String(code).replace(/\n$/, '')}
      </SyntaxHighlighter>
    </div>
  );
};

export function Column({ ratio = '1/2', children }: { ratio?: string, children: React.ReactNode }) {
  const gridClasses: Record<string, string> = {
    "auto": "grid-cols-1 md:grid-cols-auto-fit",
    "1/1": "grid-cols-1 md:grid-cols-2",
    "1/2": "grid-cols-1 md:grid-cols-[1fr_2fr]",
    "2/1": "grid-cols-1 md:grid-cols-[2fr_1fr]",
    "1/1/1": "grid-cols-1 md:grid-cols-3",
  };
  const gridClass = gridClasses[ratio] || gridClasses["1/1"];
  
  const cols = React.Children.toArray(children).filter(React.isValidElement);
  
  return (
    <div className={`grid ${gridClass} my-6 w-full`}>
      {cols.map((child, index) => (
        <div key={index} className={index !== 0 ? "pt-6 mt-6 md:pt-0 md:mt-0 border-t md:border-t-0 md:border-l border-white/5 md:pl-6" : ""}>
          <div className={index !== cols.length - 1 ? "md:pr-6" : ""}>
            {child}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Col({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function CustomAlert({ variant = "default", title, children }: { variant?: "default" | "destructive", title?: string, children: React.ReactNode }) {
  return (
    <Alert variant={variant} className="my-4">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{title || "Note"}</AlertTitle>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export function CustomCard({ title, description, children }: { title?: string, description?: string, children: React.ReactNode }) {
  return (
    <Card className="h-full flex flex-col bg-black/40 backdrop-blur-sm border border-white/10 shadow-xl overflow-hidden my-4">
      <CardHeader>
        <CardTitle>{title || "Card"}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex-1">
        <div className="text-sm text-muted-foreground">{children}</div>
      </CardContent>
    </Card>
  );
}

export function CustomFileTree({ elements }: { elements: any }) {
  let parsedElements = [];
  try {
    parsedElements = typeof elements === 'string' ? JSON.parse(elements) : elements;
    const getAllIds = (nodes: any[]): string[] => {
      let ids: string[] = [];
      for (const node of nodes) {
        ids.push(node.id);
        if (node.children) ids.push(...getAllIds(node.children));
      }
      return ids;
    };
    const expandedIds = getAllIds(parsedElements);
    return (
      <div className="relative flex min-h-[150px] w-full flex-col items-start justify-center overflow-hidden rounded-lg border border-white/10 bg-black/40 backdrop-blur-sm my-4 p-4 shadow-xl">
        <Tree className="overflow-hidden bg-transparent" initialSelectedId="1" initialExpandedItems={expandedIds} elements={parsedElements} />
      </div>
    );
  } catch (e) {
    return <div className="text-red-500 text-sm p-4 border border-red-500/30 rounded bg-red-500/10 my-4">Invalid File Tree</div>;
  }
}

const components = {
  h1: ({ children }: any) => <h1 className="text-3xl font-bold mt-6 mb-4 text-foreground">{children}</h1>,
  h2: ({ children }: any) => <h2 className="text-2xl font-bold mt-5 mb-3 text-foreground">{children}</h2>,
  h3: ({ children }: any) => <h3 className="text-xl font-semibold mt-4 mb-2 text-foreground">{children}</h3>,
  h4: ({ children }: any) => <h4 className="text-lg font-semibold mt-3 mb-2 text-foreground">{children}</h4>,
  h5: ({ children }: any) => <h5 className="text-base font-semibold mt-2 mb-1 text-foreground">{children}</h5>,
  h6: ({ children }: any) => <h6 className="text-sm font-semibold mt-2 mb-1 text-foreground">{children}</h6>,
  p: ({ children }: any) => <p className="text-base text-muted-foreground leading-relaxed mb-4">{children}</p>,
  a: ({ href, children }: any) => <a href={href} className="text-indigo-400 hover:underline">{children}</a>,
  ul: ({ children }: any) => <ul className="list-disc pl-6 mb-4 text-muted-foreground">{children}</ul>,
  ol: ({ children }: any) => <ol className="list-decimal pl-6 mb-4 text-muted-foreground">{children}</ol>,
  li: ({ children }: any) => <li className="mb-1">{children}</li>,
  blockquote: ({ children }: any) => <blockquote className="border-l-4 border-indigo-500/50 pl-4 py-3 italic text-muted-foreground bg-indigo-500/5 my-4 rounded-r-md [&>*:last-child]:mb-0">{children}</blockquote>,
  hr: () => <hr className="border-t border-white/5 my-6" />,
  table: ({ children }: any) => <div className="my-4 w-full overflow-y-auto"><Table>{children}</Table></div>,
  thead: ({ children }: any) => <TableHeader>{children}</TableHeader>,
  tbody: ({ children }: any) => <TableBody>{children}</TableBody>,
  tr: ({ children }: any) => <TableRow>{children}</TableRow>,
  th: ({ children }: any) => <TableHead>{children}</TableHead>,
  td: ({ children }: any) => <TableCell>{children}</TableCell>,
  pre: ({ children, ...props }: any) => {
    const childArray = React.Children.toArray(children);
    if (childArray.length === 1 && React.isValidElement(childArray[0])) {
      const childProps = childArray[0].props as any;
      const className = typeof childProps?.className === 'string' ? childProps.className : '';
      const match = /language-(\w+)/.exec(className);
      if (match) {
        return <CodeBlockComponent code={childProps.children as string} language={match[1]} />;
      }
    }
    return <pre {...props}>{children}</pre>;
  },
  code: ({ className, children, ...props }: any) => {
    const isInline = !className?.includes('language-');
    if (isInline) {
      return (
        <code className={`bg-indigo-500/10 text-indigo-300 px-1.5 py-1 mx-0.5 rounded-md font-mono text-[0.9em] border border-indigo-500/20 ${className || ''}`} {...props}>
          {children}
        </code>
      );
    }
    return <code className={className} {...props}>{children}</code>;
  },
  Column,
  Col,
  Alert: CustomAlert,
  Card: CustomCard,
  FileTree: CustomFileTree,
};

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const [MDXContent, setMDXContent] = useState<React.ElementType | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const compileMDX = async () => {
      try {
        setError(null);
        // evaluate returns { default: MDXContent }
        const result = await evaluate(content, { 
          ...(runtime as any), 
          remarkPlugins: [remarkGfm] 
        });
        
        if (isMounted) {
          setMDXContent(() => result.default);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err);
        }
      }
    };

    compileMDX();
    
    return () => {
      isMounted = false;
    };
  }, [content]);

  try {
    const json = JSON.parse(content);
    if (typeof json === 'object' && json !== null) {
      return (
        <Alert variant="destructive" className="my-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Incompatible Content</AlertTitle>
          <AlertDescription>
            This content is using the deprecated drag-and-drop builder format. Please recreate it using the new Markdown editor.
          </AlertDescription>
        </Alert>
      );
    }
  } catch {
    // Not JSON, continue rendering MDX
  }

  if (error) {
    return (
      <Alert variant="destructive" className="my-4">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>MDX Compilation Error</AlertTitle>
        <AlertDescription>
          <pre className="text-xs whitespace-pre-wrap">{error.message}</pre>
        </AlertDescription>
      </Alert>
    );
  }

  if (!MDXContent) {
    return <div className="text-muted-foreground animate-pulse my-4 text-sm">Rendering...</div>;
  }

  return (
    <div className="markdown-body">
      <MDXContent components={components} />
    </div>
  );
}
