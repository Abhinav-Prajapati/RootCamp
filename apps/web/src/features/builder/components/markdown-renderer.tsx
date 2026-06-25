import React from "react";
import ReactMarkdown from "react-markdown";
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

// Simple YAML-like parser for custom blocks
function parseYamlLike(text: string, expectedKeys?: string[]): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = text.split('\n');
  let currentKey = '';
  let currentValue: string[] = [];

  for (let line of lines) {
    line = line.replace(/\r$/, '');
    const match = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (match && (!expectedKeys || expectedKeys.includes(match[1]))) {
      if (currentKey) {
        result[currentKey] = currentValue.join('\n').trim();
      }
      currentKey = match[1];
      currentValue = match[2] ? [match[2]] : [];
    } else if (currentKey) {
      currentValue.push(line);
    }
  }
  if (currentKey) {
    result[currentKey] = currentValue.join('\n').trim();
  }
  
  return result;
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
      <div className="bg-indigo-500/10 px-4 py-2 border-b border-indigo-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-mono text-indigo-300">{language}</span>
        </div>
        <button 
          onClick={handleCopy}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-300 hover:text-indigo-100 flex items-center gap-1.5 text-xs bg-indigo-500/20 hover:bg-indigo-500/40 px-2.5 py-1 rounded-md cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'bash'}
        style={vscDarkPlus}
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
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // If the content looks like old JSON builder data, we render an error or just nothing.
  // We removed backward compatibility as requested.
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
    // Not JSON, continue rendering markdown
  }

  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h1 className="text-3xl font-bold mt-6 mb-4 text-foreground">{children}</h1>,
          h2: ({ children }) => <h2 className="text-2xl font-bold mt-5 mb-3 text-foreground">{children}</h2>,
          h3: ({ children }) => <h3 className="text-xl font-semibold mt-4 mb-2 text-foreground">{children}</h3>,
          h4: ({ children }) => <h4 className="text-lg font-semibold mt-3 mb-2 text-foreground">{children}</h4>,
          h5: ({ children }) => <h5 className="text-base font-semibold mt-2 mb-1 text-foreground">{children}</h5>,
          h6: ({ children }) => <h6 className="text-sm font-semibold mt-2 mb-1 text-foreground">{children}</h6>,
          p: ({ children }) => <p className="text-base text-muted-foreground leading-relaxed mb-4">{children}</p>,
          a: ({ href, children }) => <a href={href} className="text-indigo-400 hover:underline">{children}</a>,
          ul: ({ children }) => <ul className="list-disc pl-6 mb-4 text-muted-foreground">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 text-muted-foreground">{children}</ol>,
          li: ({ children }) => <li className="mb-1">{children}</li>,
          blockquote: ({ children }) => <blockquote className="border-l-4 border-indigo-500/50 pl-4 py-3 italic text-muted-foreground bg-indigo-500/5 my-4 rounded-r-md [&>*:last-child]:mb-0">{children}</blockquote>,
          hr: () => <hr className="border-t border-white/5 my-6" />,
          table: ({ children }) => <div className="my-4 w-full overflow-y-auto"><Table>{children}</Table></div>,
          thead: ({ children }) => <TableHeader>{children}</TableHeader>,
          tbody: ({ children }) => <TableBody>{children}</TableBody>,
          tr: ({ children }) => <TableRow>{children}</TableRow>,
          th: ({ children }) => <TableHead>{children}</TableHead>,
          td: ({ children }) => <TableCell>{children}</TableCell>,
          pre: ({ children, ...props }) => {
            const childArray = React.Children.toArray(children);
            if (childArray.length === 1 && React.isValidElement(childArray[0])) {
               const childProps = childArray[0].props as any;
               const className = typeof childProps?.className === 'string' ? childProps.className : '';
               const match = /language-(\w+)/.exec(className);
               if (match) {
                 return <>{children}</>;
               }
            }
            return <pre {...props}>{children}</pre>;
          },
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : '';
            const text = String(children).replace(/\n$/, '');

            if (language === 'column') {
              const parsed = parseYamlLike(text, ['ratio', 'left', 'right', 'center']);
              const ratio = parsed.ratio || '1/2';
              
              const gridClasses: Record<string, string> = {
                "auto": "grid-cols-1 md:grid-cols-auto-fit",
                "1/1": "grid-cols-1 md:grid-cols-2",
                "1/2": "grid-cols-1 md:grid-cols-[1fr_2fr]",
                "2/1": "grid-cols-1 md:grid-cols-[2fr_1fr]",
                "1/1/1": "grid-cols-1 md:grid-cols-3",
              };
              
              const gridClass = gridClasses[ratio] || gridClasses["1/1"];

              const cols = [];
              if (parsed.left) cols.push(parsed.left);
              if (parsed.center) cols.push(parsed.center);
              if (parsed.right) cols.push(parsed.right);

              return (
                <div className={`grid ${gridClass} my-6 w-full`}>
                  {cols.map((colContent, index) => (
                    <div 
                      key={index} 
                      className={index !== 0 ? "pt-6 mt-6 md:pt-0 md:mt-0 border-t md:border-t-0 md:border-l border-white/5 md:pl-6" : ""}
                    >
                      <div className={index !== cols.length - 1 ? "md:pr-6" : ""}>
                        <MarkdownRenderer content={colContent} />
                      </div>
                    </div>
                  ))}
                </div>
              );
            }

            if (language === 'alert') {
              const parsed = parseYamlLike(text, ['variant', 'title', 'description']);
              return (
                <Alert variant={(parsed.variant as any) || "default"} className="my-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>{parsed.title || "Note"}</AlertTitle>
                  <AlertDescription>{parsed.description || ""}</AlertDescription>
                </Alert>
              );
            }

            if (language === 'card') {
              const parsed = parseYamlLike(text, ['title', 'description', 'content']);
              return (
                <Card className="h-full flex flex-col bg-black/40 backdrop-blur-sm border border-white/10 shadow-xl overflow-hidden my-4">
                  <CardHeader>
                    <CardTitle>{parsed.title || "Card"}</CardTitle>
                    {parsed.description && <CardDescription>{parsed.description}</CardDescription>}
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground">{parsed.content || ""}</p>
                  </CardContent>
                </Card>
              );
            }

            if (language === 'filetree') {
              let parsedElements = [];
              try {
                parsedElements = JSON.parse(text);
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
                return <div className="text-red-500 text-sm p-4 border border-red-500/30 rounded bg-red-500/10 my-4">Invalid JSON for File Tree</div>;
              }
            }

            if (match) {
              return <CodeBlockComponent code={text} language={language} />;
            }

            return (
              <code 
                className={`bg-indigo-500/10 text-indigo-300 px-1.5 py-1 mx-0.5 rounded-md font-mono text-[0.9em] border border-indigo-500/20 ${className || ''}`} 
                {...props}
              >
                {children}
              </code>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
