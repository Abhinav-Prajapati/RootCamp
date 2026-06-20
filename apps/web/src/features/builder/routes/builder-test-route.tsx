import { useState } from "react";
import { MarkdownEditor } from "../components/markdown-editor";

const defaultMarkdown = `
# Markdown Renderer Test

This is a test of the new Markdown Editor and Renderer.

## Standard Markdown

- Item 1
- Item 2

> [!note]
> This uses github flavored markdown blockquotes.

## Custom Blocks

\`\`\`alert
variant: destructive
title: Warning!
description: This is a custom alert component rendered from markdown.
\`\`\`

\`\`\`column
ratio: 1/2
left:
### Left Column
Some text in the left column.
right:
### Right Column
Some text in the right column.

\`\`\`card
title: Nested Card
content: Cards can be rendered inside columns too!
\`\`\`
\`\`\`

\`\`\`filetree
[
  {
    "id": "1",
    "name": "src",
    "isSelectable": true,
    "children": [
      { "id": "2", "name": "app.tsx", "isSelectable": true },
      { "id": "3", "name": "components", "isSelectable": true, "children": [
        { "id": "4", "name": "button.tsx", "isSelectable": true }
      ]}
    ]
  }
]
\`\`\`
`;

export const BuilderTestRoute = () => {
  const [content, setContent] = useState(defaultMarkdown);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <div className="flex h-14 items-center border-b px-4 font-semibold">
        Markdown Editor Sandbox
      </div>
      <div className="flex flex-1 overflow-hidden p-6">
        <MarkdownEditor
          contentString={content}
          onChange={setContent}
        />
      </div>
    </div>
  );
};

export default BuilderTestRoute;
