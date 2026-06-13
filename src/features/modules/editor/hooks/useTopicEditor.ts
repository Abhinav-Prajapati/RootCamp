/**
 * @file useTopicEditor.ts
 * @description Encapsulates local UI state for the TopicEditor view.
 * Provides synchronized scroll handling between editor and preview panes.
 */

import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { useCallback,useMemo, useRef } from 'react';

import type { Topic } from '../../types';

export function useTopicEditor(_topic: Topic) {
  const editorScrollRef = useRef<HTMLDivElement>(null);
  const previewScrollRef = useRef<HTMLDivElement>(null);
  const isScrollingSynced = useRef<'editor' | 'preview' | null>(null);

  const markdownEditorExtensions = useMemo(() => [
    markdown({ base: markdownLanguage, codeLanguages: languages }),
  ], []);

  /**
   * Synchronize scroll position from source pane to target pane.
   * Uses a lock (`isScrollingSynced`) to prevent infinite scroll loops.
   */
  const handleEditorScroll = useCallback(() => {
    if (isScrollingSynced.current === 'preview') return;
    isScrollingSynced.current = 'editor';

    const editorEl = editorScrollRef.current;
    const previewEl = previewScrollRef.current;
    if (!editorEl || !previewEl) return;

    const scrollRatio = editorEl.scrollTop / (editorEl.scrollHeight - editorEl.clientHeight || 1);
    previewEl.scrollTop = scrollRatio * (previewEl.scrollHeight - previewEl.clientHeight);

    requestAnimationFrame(() => {
      isScrollingSynced.current = null;
    });
  }, []);

  const handlePreviewScroll = useCallback(() => {
    if (isScrollingSynced.current === 'editor') return;
    isScrollingSynced.current = 'preview';

    const editorEl = editorScrollRef.current;
    const previewEl = previewScrollRef.current;
    if (!editorEl || !previewEl) return;

    const scrollRatio = previewEl.scrollTop / (previewEl.scrollHeight - previewEl.clientHeight || 1);
    editorEl.scrollTop = scrollRatio * (editorEl.scrollHeight - editorEl.clientHeight);

    requestAnimationFrame(() => {
      isScrollingSynced.current = null;
    });
  }, []);

  return {
    editorScrollRef,
    previewScrollRef,
    handleEditorScroll,
    handlePreviewScroll,
    markdownEditorExtensions,
  };
}
