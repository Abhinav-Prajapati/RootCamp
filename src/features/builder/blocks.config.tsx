import React from "react";
import { AlertCircle, Terminal as TerminalIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MagicCard } from "@/components/ui/magic-card";
import { RippleButton } from "@/components/ui/ripple-button";
import type { BuilderConfig } from "./types";

export const blocksConfig: BuilderConfig = {
  components: {
    HeadingBlock: {
      fields: {
        title: { type: "text", label: "Title" },
        size: {
          type: "select",
          label: "Size",
          options: [
            { label: "H1", value: "h1" },
            { label: "H2", value: "h2" },
            { label: "H3", value: "h3" },
            { label: "H4", value: "h4" },
            { label: "H5", value: "h5" },
            { label: "H6", value: "h6" },
          ],
        },
      },
      defaultProps: {
        title: "Heading",
        size: "h2",
      },
      render: ({ title, size }) => {
        const Tag = size as React.ElementType;
        const classes: Record<string, string> = {
          h1: "text-3xl font-bold mt-6 mb-4 text-foreground",
          h2: "text-2xl font-bold mt-5 mb-3 text-foreground",
          h3: "text-xl font-semibold mt-4 mb-2 text-foreground",
          h4: "text-lg font-semibold mt-3 mb-2 text-foreground",
          h5: "text-base font-semibold mt-2 mb-1 text-foreground",
          h6: "text-sm font-semibold mt-2 mb-1 text-foreground",
        };
        return <Tag className={classes[size as string]}>{title}</Tag>;
      },
    },
    Paragraph: {
      fields: {
        text: { type: "textarea", label: "Text" },
      },
      defaultProps: {
        text: "Write some text here...",
      },
      render: ({ text }) => {
        return <p className="text-base text-muted-foreground leading-relaxed mb-4">{text}</p>;
      },
    },
    CodeBlock: {
      fields: {
        language: {
          type: "select",
          label: "Language",
          options: [
            { label: "JavaScript/TypeScript", value: "javascript" },
            { label: "Python", value: "python" },
            { label: "Bash/Shell", value: "bash" },
            { label: "Plain Text", value: "text" },
          ],
        },
        code: { type: "textarea", label: "Code" },
      },
      defaultProps: {
        language: "javascript",
        code: "console.log('Hello, World!');",
      },
      render: ({ code, language }) => {
        return (
          <div className="border border-indigo-500/20 overflow-hidden bg-black/40 backdrop-blur-sm rounded-lg my-4 shadow-[0_0_15px_rgba(99,102,241,0.05)]">
            <div className="bg-indigo-500/10 px-4 py-2 border-b border-indigo-500/20 flex items-center gap-2">
              <TerminalIcon className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-mono text-indigo-300">{language}</span>
            </div>
            <pre className="p-4 overflow-x-auto text-sm text-indigo-100 font-mono">
              <code>{code}</code>
            </pre>
          </div>
        );
      },
    },
    AlertBlock: {
      fields: {
        title: { type: "text", label: "Title" },
        description: { type: "textarea", label: "Description" },
        variant: {
          type: "select",
          label: "Variant",
          options: [
            { label: "Default", value: "default" },
            { label: "Destructive", value: "destructive" },
          ],
        },
      },
      defaultProps: {
        title: "Note",
        description: "This is an important note.",
        variant: "default",
      },
      render: ({ title, description, variant }) => {
        return (
          <Alert variant={variant as any} className="my-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>{description}</AlertDescription>
          </Alert>
        );
      },
    },
    CardBlock: {
      fields: {
        title: { type: "text", label: "Title" },
        description: { type: "textarea", label: "Description" },
        content: { type: "textarea", label: "Content" },
      },
      defaultProps: {
        title: "Card Title",
        description: "Card Description",
        content: "Card content goes here.",
      },
      render: ({ title, description, content }) => {
        return (
          <Card className="my-4">
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{content}</p>
            </CardContent>
          </Card>
        );
      },
    },
    MagicCardBlock: {
      fields: {
        title: { type: "text", label: "Title" },
        description: { type: "textarea", label: "Description" },
        content: { type: "textarea", label: "Content" },
        gradientColor: { type: "text", label: "Gradient Color" },
      },
      defaultProps: {
        title: "Magic Features",
        description: "Hover over this card to see the effect.",
        content: "This uses Magic UI components to create a stunning visual experience.",
        gradientColor: "#262626",
      },
      render: ({ title, description, content, gradientColor }) => {
        return (
          <MagicCard
            className="cursor-pointer flex-col p-6 shadow-2xl my-4 min-h-[200px]"
            gradientColor={gradientColor}
          >
            <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground mb-4">{description}</p>
            <p className="text-base text-foreground">{content}</p>
          </MagicCard>
        );
      },
    },
    ButtonBlock: {
      fields: {
        label: { type: "text", label: "Label" },
        variant: {
          type: "select",
          label: "Variant",
          options: [
            { label: "Default", value: "default" },
            { label: "Destructive", value: "destructive" },
            { label: "Outline", value: "outline" },
            { label: "Secondary", value: "secondary" },
            { label: "Ghost", value: "ghost" },
            { label: "Link", value: "link" },
          ],
        },
      },
      defaultProps: {
        label: "Click Me",
        variant: "default",
      },
      render: ({ label, variant }) => {
        return <Button variant={variant as any} className="my-2">{label}</Button>;
      },
    },
    RippleButtonBlock: {
      fields: {
        label: { type: "text", label: "Label" },
        rippleColor: { type: "text", label: "Ripple Color" },
      },
      defaultProps: {
        label: "Ripple Button",
        rippleColor: "#ffffff",
      },
      render: ({ label, rippleColor }) => {
        return <RippleButton rippleColor={rippleColor} className="my-2">{label}</RippleButton>;
      },
    },
    Columns: {
      fields: {
        distribution: {
          type: "select",
          label: "Distribution",
          options: [
            { label: "Auto", value: "auto" },
            { label: "1-1", value: "1-1" },
            { label: "1-1-1", value: "1-1-1" },
            { label: "1-2", value: "1-2" },
            { label: "2-1", value: "2-1" },
          ],
        },
      },
      defaultProps: {
        distribution: "1-1",
      },
      render: ({ distribution }, renderZone) => {
        if (!renderZone) return null;
        
        const gridClasses: Record<string, string> = {
          "auto": "grid-cols-1 md:grid-cols-auto-fit gap-4",
          "1-1": "grid-cols-1 md:grid-cols-2 gap-4",
          "1-1-1": "grid-cols-1 md:grid-cols-3 gap-4",
          "1-2": "grid-cols-1 md:grid-cols-[1fr_2fr] gap-4",
          "2-1": "grid-cols-1 md:grid-cols-[2fr_1fr] gap-4",
        };
        return (
          <div className={`grid ${gridClasses[distribution as string]} my-4 w-full`}>
            {distribution === "auto" && renderZone("zone-1")}
            {distribution === "1-1" && (
              <>
                {renderZone("left")}
                {renderZone("right")}
              </>
            )}
            {distribution === "1-1-1" && (
              <>
                {renderZone("col-1")}
                {renderZone("col-2")}
                {renderZone("col-3")}
              </>
            )}
            {distribution === "1-2" && (
              <>
                {renderZone("left")}
                {renderZone("right")}
              </>
            )}
            {distribution === "2-1" && (
              <>
                {renderZone("left")}
                {renderZone("right")}
              </>
            )}
          </div>
        );
      },
    },
  },
};
