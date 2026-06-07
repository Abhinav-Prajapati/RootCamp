/**
 * @file LayoutGrid.tsx
 * @description Renders a grid/flex layout based on column segments.
 * Used via ````layout directive in markdown content.
 *
 * Syntax:
 * ````layout
 * :::col{7}
 * # Left Side
 * Content for the left side (7 parts wide)
 * :::col{5}
 * # Right Side
 * Content for the right side (5 parts wide)
 * ````
 */

import React from 'react';

interface LayoutGridProps {
  content: string;
  renderMarkdown: (markdown: string) => React.ReactNode;
}

const MarkdownColumn = React.memo(({ text, renderMarkdown }: { text: string, renderMarkdown: (markdown: string) => React.ReactNode }) => {
  return <>{renderMarkdown(text)}</>;
});

export const LayoutGrid = React.memo(function LayoutGrid({ content, renderMarkdown }: LayoutGridProps) {
  // Split the raw text by the :::col delimiter
  // It might look like ":::col{7}\ncontent" or just ":::col\ncontent"

  // Use a regex to split and optionally capture the {size}
  const colRegex = /:::col(?:\{(\d+)\})?/g;

  // We need to parse this into chunks.
  // The simplest way is string.split, but if we need the size we can use matchAll or a combination.

  const columns: { size: number; text: string }[] = [];

  // We need to parse this into chunks.

  // To correctly parse the content *between* matches
  // However, the first match might be at index 0.
  // Let's normalize by ensuring it starts with a match, or just split by the regex.

  // String.split with a regex that has capture groups will include the captured groups in the output array.
  // Example: ":::col{7} A :::col B".split(/:::col(?:\{(\d+)\})?/)
  // Result: ["", "7", " A ", undefined, " B"]
  const parts = content.split(colRegex);

  // parts[0] is anything before the first :::col. Usually empty or whitespace.
  // parts[1] is the size for the first col, parts[2] is the text for the first col.
  // parts[3] is the size for the second col, parts[4] is the text for the second col.

  for (let i = 1; i < parts.length; i += 2) {
    const sizeStr = parts[i];
    const textStr = parts[i + 1] || '';

    // If the content before the very first :::col was non-empty, we might want to ignore it or treat it as a column.
    // For simplicity, we just look at the captured groups.

    const size = sizeStr ? parseInt(sizeStr, 10) : 1; // Default size 1 if not provided

    // If there's valid text (or even if it's empty but explicitly declared), add the column.
    // We trim the text so we don't render empty columns for just trailing newlines.
    if (textStr.trim().length > 0) {
      columns.push({ size, text: textStr.trim() });
    }
  }

  if (columns.length === 0) {
    // Fallback if no :::col was found, just render the whole thing as one col
    columns.push({ size: 1, text: content.trim() });
  }

  // Calculate total size for flex-basis / percentages
  const totalSize = columns.reduce((acc, col) => acc + col.size, 0);

  return (
    <div className="flex flex-col md:flex-row gap-6 my-6 w-full items-start">
      {columns.map((col, index) => {
        const percentage = totalSize > 0 ? (col.size / totalSize) * 100 : 100;
        return (
          <div
            key={index}
            className="w-full flex-shrink-0"
            style={{
              // On desktop (md), take up the specified fraction. On mobile, it defaults to w-full via classes.
              // We'll use flex-basis in inline styles but allow it to wrap.
              flexBasis: `calc(${percentage}% - ${((columns.length - 1) * 24) / columns.length}px)`,
              flexGrow: 1,
            }}
          >
            <MarkdownColumn text={col.text} renderMarkdown={renderMarkdown} />
          </div>
        );
      })}
    </div>
  );
});
