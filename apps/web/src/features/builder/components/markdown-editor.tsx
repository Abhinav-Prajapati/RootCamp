import React, { useRef, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { MarkdownRenderer } from "./markdown-renderer";

interface MarkdownEditorProps {
  contentString: string;
  onChange: (contentString: string) => void;
  title?: string;
}

export function MarkdownEditor({
  contentString,
  onChange,
}: MarkdownEditorProps) {
  const editorWrapperRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const isSyncingLeft = useRef(false);
  const isSyncingRight = useRef(false);

  const syncPreview = (percentage: number) => {
    if (!previewRef.current) return;
    isSyncingLeft.current = true;
    const target = previewRef.current;
    target.scrollTop = percentage * (target.scrollHeight - target.clientHeight);
  };

  const handlePreviewScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (isSyncingLeft.current) {
      isSyncingLeft.current = false;
      return;
    }
    const editorScroller = editorWrapperRef.current?.querySelector('.cm-scroller') || editorWrapperRef.current;
    if (!editorScroller) return;
    
    const target = e.currentTarget;
    const scrollRange = target.scrollHeight - target.clientHeight;
    if (scrollRange <= 0) return;
    
    isSyncingRight.current = true;
    const percentage = target.scrollTop / scrollRange;
    editorScroller.scrollTop = percentage * (editorScroller.scrollHeight - editorScroller.clientHeight);
  };

  useEffect(() => {
    const wrapper = editorWrapperRef.current;
    if (!wrapper) return;
    
    const handleEditorScroll = (e: Event) => {
      if (isSyncingRight.current) {
        isSyncingRight.current = false;
        return;
      }
      const target = e.target as HTMLElement;
      if (target === wrapper || (target.classList && target.classList.contains('cm-scroller'))) {
        const scrollRange = target.scrollHeight - target.clientHeight;
        if (scrollRange <= 0) return;
        syncPreview(target.scrollTop / scrollRange);
      }
    };
    
    wrapper.addEventListener('scroll', handleEditorScroll, true);
    return () => wrapper.removeEventListener('scroll', handleEditorScroll, true);
  }, []);
  return (
    <div className="flex-1 flex flex-col min-h-0 h-full relative w-full border border-border/50 rounded-lg overflow-hidden bg-background">


      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Editor Half */}
        <div ref={editorWrapperRef} className="flex-1 min-h-0 overflow-y-auto border-r border-border/50">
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
        <div 
          ref={previewRef}
          onScroll={handlePreviewScroll}
          className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6 bg-background"
        >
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
