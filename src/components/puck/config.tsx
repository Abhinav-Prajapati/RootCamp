import type { Config } from "@measured/puck";
import { DropZone } from "@measured/puck";
import { AlertCircle, Terminal as TerminalIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MagicCard } from "@/components/ui/magic-card";
import { RippleButton } from "@/components/ui/ripple-button";

// Basic Types
export type Props = {
  HeadingBlock: { title: string; size: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" };
  Paragraph: { text: string };
  AlertBlock: { title: string; description: string; variant: "default" | "destructive" };
  CardBlock: { title: string; description: string; content: string };
  MagicCardBlock: { title: string; description: string; content: string; gradientColor: string };
  ButtonBlock: { label: string; variant: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" };
  RippleButtonBlock: { label: string; rippleColor: string };
  CodeBlock: { code: string; language: string };
  Columns: { distribution: "auto" | "1-1" | "1-1-1" | "1-2" | "2-1" };
};

export const config: Config<Props> = {
  components: {
    HeadingBlock: {
      fields: {
        title: { type: "text" },
        size: {
          type: "select",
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
        const Tag = size;
        const classes = {
          h1: "text-3xl font-bold mt-6 mb-4",
          h2: "text-2xl font-bold mt-5 mb-3",
          h3: "text-xl font-semibold mt-4 mb-2",
          h4: "text-lg font-semibold mt-3 mb-2",
          h5: "text-base font-semibold mt-2 mb-1",
          h6: "text-sm font-semibold mt-2 mb-1",
        };
        return <Tag className={classes[size]}>{title}</Tag>;
      },
    },
    Paragraph: {
      fields: {
        text: { type: "textarea" },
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
          options: [
            { label: "JavaScript/TypeScript", value: "javascript" },
            { label: "Python", value: "python" },
            { label: "Bash/Shell", value: "bash" },
            { label: "Plain Text", value: "text" },
          ],
        },
        code: { type: "textarea" },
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
        title: { type: "text" },
        description: { type: "textarea" },
        variant: {
          type: "select",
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
          <Alert variant={variant} className="my-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>{description}</AlertDescription>
          </Alert>
        );
      },
    },
    CardBlock: {
      fields: {
        title: { type: "text" },
        description: { type: "textarea" },
        content: { type: "textarea" },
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
        title: { type: "text" },
        description: { type: "textarea" },
        content: { type: "textarea" },
        gradientColor: { type: "text" },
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
            <p className="text-base">{content}</p>
          </MagicCard>
        );
      },
    },
    ButtonBlock: {
      fields: {
        label: { type: "text" },
        variant: {
          type: "select",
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
        return <Button variant={variant} className="my-2">{label}</Button>;
      },
    },
    RippleButtonBlock: {
      fields: {
        label: { type: "text" },
        rippleColor: { type: "text" },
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
      render: ({ distribution }) => {
        const gridClasses = {
          "auto": "grid-cols-1 md:grid-cols-auto-fit gap-4",
          "1-1": "grid-cols-1 md:grid-cols-2 gap-4",
          "1-1-1": "grid-cols-1 md:grid-cols-3 gap-4",
          "1-2": "grid-cols-1 md:grid-cols-[1fr_2fr] gap-4",
          "2-1": "grid-cols-1 md:grid-cols-[2fr_1fr] gap-4",
        };
        return (
          <div className={`grid ${gridClasses[distribution]} my-4`}>
            {/* We render dropzones based on the distribution type */}
            {distribution === "auto" && <PuckDropZone name="zone-1" />}
            {distribution === "1-1" && (
              <>
                <PuckDropZone name="left" />
                <PuckDropZone name="right" />
              </>
            )}
            {distribution === "1-1-1" && (
              <>
                <PuckDropZone name="col-1" />
                <PuckDropZone name="col-2" />
                <PuckDropZone name="col-3" />
              </>
            )}
            {distribution === "1-2" && (
              <>
                <PuckDropZone name="left" />
                <PuckDropZone name="right" />
              </>
            )}
            {distribution === "2-1" && (
              <>
                <PuckDropZone name="left" />
                <PuckDropZone name="right" />
              </>
            )}
          </div>
        );
      },
    },
  },
};

// Helper for dropzones
const PuckDropZone = ({ name }: { name: string }) => {
  return (
    <div className="flex flex-col min-h-[100px] border border-dashed border-border/50 rounded-lg p-2">
      <DropZone zone={name} />
    </div>
  );
};
