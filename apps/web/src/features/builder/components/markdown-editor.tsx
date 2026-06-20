import { useState } from "react";
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarkdownRenderer } from "./markdown-renderer";
import { Edit3, Eye } from "lucide-react";

interface MarkdownEditorProps {
  contentString: string;
  onChange: (contentString: string) => void;
  title?: string;
  componentsContainer?: HTMLElement | null;
  fieldsContainer?: HTMLElement | null;
}

export function MarkdownEditor({
  contentString,
  onChange,
}: MarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState("edit");

  // For users who still have the old JSON data, we should not throw error in editor,
  // but instead show them a plain text or clear it out.
  // The user requested NO backward compatibility, so we just show the raw content.

  return (
    <div className="flex-1 flex flex-col min-h-0 h-full relative w-full border border-border/50 rounded-lg overflow-hidden bg-background">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full m-0">
        <div className="flex items-center px-4 py-2 border-b bg-muted/20 shrink-0">
          <TabsList className="h-8">
            <TabsTrigger value="edit" className="text-xs px-3 h-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Edit3 className="w-3.5 h-3.5 mr-1.5" />
              Edit
            </TabsTrigger>
            <TabsTrigger value="preview" className="text-xs px-3 h-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Eye className="w-3.5 h-3.5 mr-1.5" />
              Preview
            </TabsTrigger>
          </TabsList>
          <div className="ml-auto text-xs text-muted-foreground hidden sm:flex items-center gap-2">
            <span>Supports standard Markdown</span>
            <span className="w-1 h-1 rounded-full bg-border" />
            <span>Custom blocks: <code className="text-primary/80 bg-primary/10 px-1 py-0.5 rounded">```column</code> <code className="text-primary/80 bg-primary/10 px-1 py-0.5 rounded">```card</code> <code className="text-primary/80 bg-primary/10 px-1 py-0.5 rounded">```alert</code></span>
          </div>
        </div>

        <TabsContent value="edit" className="flex-1 min-h-0 m-0 overflow-y-auto data-[state=active]:flex flex-col p-0">
          <CodeMirror
            value={contentString || ""}
            height="100%"
            theme="dark"
            extensions={[markdown()]}
            onChange={onChange}
            basicSetup={{
              lineNumbers: true,
              foldGutter: true,
              highlightActiveLine: true,
            }}
            className="flex-1 text-[13px] md:text-sm font-mono h-full [&>.cm-editor]:h-full"
          />
        </TabsContent>

        <TabsContent value="preview" className="flex-1 min-h-0 m-0 overflow-y-auto p-4 md:p-6 bg-background data-[state=active]:block">
          <div className="max-w-4xl mx-auto">
            {contentString ? (
              <MarkdownRenderer content={contentString} />
            ) : (
              <div className="flex h-[200px] items-center justify-center text-muted-foreground text-sm border-2 border-dashed rounded-xl">
                Nothing to preview
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
