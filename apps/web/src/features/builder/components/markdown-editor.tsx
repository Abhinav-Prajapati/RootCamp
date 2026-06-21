import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { MarkdownRenderer } from "./markdown-renderer";
import { Edit3, Eye } from "lucide-react";

interface MarkdownEditorProps {
  contentString: string;
  onChange: (contentString: string) => void;
  title?: string;
}

export function MarkdownEditor({
  contentString,
  onChange,
}: MarkdownEditorProps) {
  return (
    <div className="flex-1 flex flex-col min-h-0 h-full relative w-full border border-border/50 rounded-lg overflow-hidden bg-background">


      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Editor Half */}
        <div className="flex-1 min-h-0 overflow-y-auto border-r border-border/50">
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
        </div>

        {/* Preview Half */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6 bg-background">
          <div className="max-w-4xl mx-auto">
            {contentString ? (
              <MarkdownRenderer content={contentString} />
            ) : (
              <div className="flex h-[200px] items-center justify-center text-muted-foreground text-sm border-2 border-dashed rounded-xl">
                Nothing to preview
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
