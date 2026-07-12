import React, { useState, useEffect } from "react";
import * as runtime from 'react/jsx-runtime';
import { evaluate } from '@mdx-js/mdx';
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { AlertCircle, Check, Copy } from "lucide-react";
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
    <div className="border border-white/10 overflow-hidden bg-[#0C0C0C] rounded-xl my-5 shadow-xl relative group">
      <div className="bg-[#141414] px-3.5 py-1.5 border-b border-white/10 flex items-center justify-between">
        <span className="text-xs font-mono text-muted-foreground lowercase tracking-wide">
          {language || 'bash'}
        </span>
        <button
          onClick={handleCopy}
          className={`opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1.5 font-mono text-xs px-2 py-0.5 rounded cursor-pointer ${
            copied
              ? 'text-emerald-400'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
          {copied ? "copied" : "copy"}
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
          color: '#a3a3a3',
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
  const isDestructive = variant === "destructive";
  return (
    <Alert
      variant={variant}
      className={`my-5 rounded-xl border ${
        isDestructive
          ? "border-rose-500/40 bg-rose-500/10 text-rose-200 shadow-[0_0_15px_rgba(225,85,84,0.1)]"
          : "border-teal-500/35 bg-teal-500/[0.07] text-teal-100 shadow-[0_0_15px_rgba(20,184,166,0.08)]"
      }`}
    >
      <AlertCircle className={`h-4 w-4 ${isDestructive ? "text-rose-400" : "text-teal-400"}`} />
      <AlertTitle className="font-semibold">{title || "Note"}</AlertTitle>
      <AlertDescription className="text-sm leading-relaxed opacity-95">{children}</AlertDescription>
    </Alert>
  );
}

export function CustomCard({ title, description, children }: { title?: string, description?: string, children: React.ReactNode }) {
  return (
    <Card className="h-full flex flex-col bg-card/40 backdrop-blur-md border border-white/10 hover:border-teal-500/30 transition-all duration-200 rounded-xl shadow-lg overflow-hidden my-5">
      <CardHeader>
        <CardTitle className="text-foreground font-semibold">{title || "Card"}</CardTitle>
        {description && <CardDescription className="text-muted-foreground">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex-1">
        <div className="text-sm text-foreground/85 leading-relaxed">{children}</div>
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
      <div className="relative flex min-h-[150px] w-full flex-col items-start justify-center overflow-hidden rounded-xl border border-white/10 hover:border-teal-500/25 transition-colors bg-[#0E0E0E] my-5 p-4 shadow-xl">
        <Tree className="overflow-hidden bg-transparent" initialSelectedId="1" initialExpandedItems={expandedIds} elements={parsedElements} />
      </div>
    );
  } catch (e) {
    return <div className="text-rose-400 text-sm p-4 border border-rose-500/30 rounded-xl bg-rose-500/10 my-4 font-mono">Invalid File Tree</div>;
  }
}

const components = {
  h1: ({ children }: any) => <h1 className="text-2xl sm:text-3xl font-bold mt-10 mb-4 tracking-tight text-foreground pb-3 border-b border-white/10 first:mt-0">{children}</h1>,
  h2: ({ children }: any) => <h2 className="text-xl sm:text-2xl font-semibold mt-8 mb-3 tracking-tight text-foreground flex items-center gap-2.5">{children}</h2>,
  h3: ({ children }: any) => <h3 className="text-lg font-semibold mt-6 mb-2 text-foreground">{children}</h3>,
  h4: ({ children }: any) => <h4 className="text-base font-semibold mt-5 mb-2 text-foreground/90">{children}</h4>,
  h5: ({ children }: any) => <h5 className="text-sm font-semibold mt-4 mb-1.5 text-foreground/90">{children}</h5>,
  h6: ({ children }: any) => <h6 className="text-xs font-semibold mt-3 mb-1 text-muted-foreground uppercase tracking-wider font-mono">{children}</h6>,
  p: ({ children }: any) => <p className="text-sm sm:text-base text-foreground/85 leading-relaxed mb-5">{children}</p>,
  a: ({ href, children }: any) => <a href={href} className="text-teal-300 underline decoration-teal-500/40 underline-offset-4 hover:text-teal-200 hover:decoration-teal-400 transition-colors">{children}</a>,
  ul: ({ children }: any) => <ul className="list-disc pl-6 mb-5 text-foreground/85 space-y-2 marker:text-teal-400/80">{children}</ul>,
  ol: ({ children }: any) => <ol className="list-decimal pl-6 mb-5 text-foreground/85 space-y-2 marker:text-teal-400 font-mono">{children}</ol>,
  li: ({ children }: any) => <li className="mb-1 leading-relaxed font-sans">{children}</li>,
  blockquote: ({ children }: any) => <blockquote className="border border-teal-500/30 px-5 py-4 text-foreground/90 bg-teal-500/[0.04] my-6 rounded-xl shadow-sm [&>*:last-child]:mb-0">{children}</blockquote>,
  hr: () => <hr className="border-t border-white/10 my-8" />,
  table: ({ children }: any) => <div className="my-6 w-full overflow-y-auto border border-white/10 rounded-xl overflow-hidden bg-card/20 shadow-sm"><Table>{children}</Table></div>,
  thead: ({ children }: any) => <TableHeader className="bg-muted/30">{children}</TableHeader>,
  tbody: ({ children }: any) => <TableBody>{children}</TableBody>,
  tr: ({ children }: any) => <TableRow className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">{children}</TableRow>,
  th: ({ children }: any) => <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{children}</TableHead>,
  td: ({ children }: any) => <TableCell className="text-foreground/85 text-sm py-3">{children}</TableCell>,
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
        <code className={`bg-teal-500/[0.08] text-teal-200 border border-teal-500/25 px-1.5 py-0.5 mx-0.5 rounded-md font-mono text-xs font-medium ${className || ''}`} {...props}>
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
