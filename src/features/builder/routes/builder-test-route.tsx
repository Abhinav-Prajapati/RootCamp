import { BuilderRoot, Canvas, Palette, PropertiesPanel } from "../index";
import type { BuilderConfig } from "../index";

const sampleConfig: BuilderConfig = {
  components: {
    Columns: {
      render: ({ leftWidth }, renderZone) => {
        // leftWidth is a percentage 0-100
        const leftPercent = Math.max(0, Math.min(100, leftWidth));
        const rightPercent = 100 - leftPercent;

        return (
          <div className="flex w-full gap-4">
            <div style={{ width: `${leftPercent}%` }}>
              {renderZone && renderZone("left")}
            </div>
            <div style={{ width: `${rightPercent}%` }}>
              {renderZone && renderZone("right")}
            </div>
          </div>
        );
      },
      fields: {
        leftWidth: {
          type: "slider",
          label: "Left Column Width (%)",
          min: 10,
          max: 90,
          step: 5,
        },
      },
      defaultProps: {
        leftWidth: 50,
      },
    },
    Hero: {
      render: ({ title, subtitle }) => (
        <div className="rounded-lg bg-indigo-600 px-6 py-16 text-center text-white w-full">
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight">{title}</h1>
          <p className="text-lg opacity-90">{subtitle}</p>
        </div>
      ),
      fields: {
        title: { type: "text", label: "Hero Title" },
        subtitle: { type: "textarea", label: "Subtitle" },
      },
      defaultProps: {
        title: "Welcome to RootCamp",
        subtitle: "The best place to learn tech skills interactively.",
      },
    },
    Text: {
      render: ({ content, align }) => (
        <div className={`py-4 text-${align} text-zinc-700 dark:text-zinc-300 w-full`}>
          {content}
        </div>
      ),
      fields: {
        content: { type: "textarea", label: "Content" },
        align: {
          type: "select",
          label: "Text Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
      },
      defaultProps: {
        content: "This is a simple text block.",
        align: "left",
      },
    },
    Button: {
      render: ({ label, variant }) => (
        <div className="py-2 text-center w-full">
          <button
            className={`rounded-md px-4 py-2 font-medium transition-colors ${
              variant === "primary"
                ? "bg-indigo-600 text-white hover:bg-indigo-700"
                : "bg-zinc-200 text-zinc-900 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            }`}
          >
            {label}
          </button>
        </div>
      ),
      fields: {
        label: { type: "text", label: "Button Label" },
        variant: {
          type: "select",
          label: "Variant",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
          ],
        },
      },
      defaultProps: {
        label: "Click me",
        variant: "primary",
      },
    },
  },
};

export const BuilderTestRoute = () => {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <div className="flex h-14 items-center border-b px-4 font-semibold">
        Builder Sandbox
      </div>
      <div className="flex flex-1 overflow-hidden">
        <BuilderRoot config={sampleConfig}>
          <div className="w-64 border-r overflow-y-auto">
            <Palette config={sampleConfig} />
          </div>
          <div className="flex-1 overflow-y-auto">
            <Canvas config={sampleConfig} />
          </div>
          <div className="w-80 border-l overflow-y-auto bg-card">
            <PropertiesPanel config={sampleConfig} />
          </div>
        </BuilderRoot>
      </div>
    </div>
  );
};

export default BuilderTestRoute;
