import { createPortal } from "react-dom";
import { blocksConfig } from "../blocks.config";
import { BuilderRoot } from "./builder";
import { Canvas } from "./canvas";
import { Palette } from "./palette";
import { PropertiesPanel } from "./properties-panel";

interface ContentBuilderProps {
  contentString: string;
  onChange: (contentString: string) => void;
  title?: string;
  componentsContainer: HTMLElement | null;
  fieldsContainer: HTMLElement | null;
}

export function ContentBuilder({
  contentString,
  onChange,
  title = "Content",
  componentsContainer,
  fieldsContainer,
}: ContentBuilderProps) {
  let builderData: any = {
    content: [],
    root: { props: { title } },
    zones: {},
  };

  const sanitizeBuilderData = (data: any) => {
    if (!data) return data;
    if (Array.isArray(data.content)) {
      data.content.forEach((item: any, i: number) => {
        if (!item.props) item.props = {};
        if (!item.props.id) item.props.id = `item-${Date.now()}-${i}`;
      });
    }
    if (data.zones) {
      Object.keys(data.zones).forEach((zoneKey) => {
        if (Array.isArray(data.zones[zoneKey])) {
          data.zones[zoneKey].forEach((item: any, i: number) => {
            if (!item.props) item.props = {};
            if (!item.props.id) item.props.id = `item-${zoneKey}-${Date.now()}-${i}`;
          });
        }
      });
    }
    return data;
  };

  if (contentString) {
    try {
      const parsed = JSON.parse(contentString);
      if (
        parsed &&
        typeof parsed === "object" &&
        ("content" in parsed || "zones" in parsed)
      ) {
        builderData = sanitizeBuilderData(parsed);
      }
    } catch {
      // Fall back to default builderData if parsing fails
    }
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 h-full relative w-full">
      <div className="absolute inset-0 overflow-hidden flex flex-col">
        <BuilderRoot
          config={blocksConfig}
          initialData={builderData}
          onChange={(data) => {
            onChange(JSON.stringify(data));
          }}
        >
          <Canvas config={blocksConfig} />
          {componentsContainer &&
            createPortal(
              <Palette config={blocksConfig} />,
              componentsContainer,
            )}
          {fieldsContainer &&
            createPortal(
              <PropertiesPanel config={blocksConfig} />,
              fieldsContainer,
            )}
        </BuilderRoot>
      </div>
    </div>
  );
}
