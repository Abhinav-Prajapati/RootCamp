/**
 * @file useTopicEditor.ts
 * @description Encapsulates local UI state for the TopicEditor view.
 */

import { useState, useMemo } from 'react';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import type { Topic } from '../../types';

export function useTopicEditor(topic: Topic) {
  const [previewMode, setPreviewMode] = useState(() => {
    const hasContent = topic.content && topic.content.trim().length > 0;
    const isDefaultBoilerplate = topic.content?.startsWith("Explain the concept here");
    return hasContent && !isDefaultBoilerplate;
  });

  const togglePreviewMode = () => setPreviewMode(prev => !prev);

  const markdownEditorExtensions = useMemo(() => [
    markdown({ base: markdownLanguage, codeLanguages: languages }),
  ], []);

  return {
    previewMode,
    togglePreviewMode,
    markdownEditorExtensions,
  };
}
