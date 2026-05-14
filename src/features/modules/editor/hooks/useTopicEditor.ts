/**
 * @file useTopicEditor.ts
 * @description Encapsulates local UI state for the TopicEditor view.
 */

import { useState } from 'react';
import type { Topic } from '../../types';

export function useTopicEditor(topic: Topic) {
  const [previewMode, setPreviewMode] = useState(() => {
    const hasContent = topic.content && topic.content.trim().length > 0;
    const isDefaultBoilerplate = topic.content?.startsWith("Explain the concept here");
    return hasContent && !isDefaultBoilerplate;
  });

  const togglePreviewMode = () => setPreviewMode(prev => !prev);

  return {
    previewMode,
    togglePreviewMode,
  };
}
