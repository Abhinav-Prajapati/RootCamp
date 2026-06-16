import React from "react";
import type { BuilderConfig, BuilderStateJSON, ComponentState } from "../types";

interface RendererProps {
  config: BuilderConfig;
  data: BuilderStateJSON | ComponentState[];
}

export const Renderer: React.FC<RendererProps> = ({ config, data }) => {
  // data can be the root JSON object { content: [...] } or just an array of components (for zones)
  const items = Array.isArray(data) ? data : data.content;

  return (
    <div className="w-full">
      {items.map((item) => {
        const componentConfig = config.components[item.type];
        if (!componentConfig) {
          return <div key={item.id} className="text-red-500">Unknown component: {item.type}</div>;
        }

        // Recursive zone rendering helper for the standalone renderer
        const renderZone = (zoneName: string) => {
          const zoneItems = item.zones?.[zoneName] || [];
          return <Renderer config={config} data={zoneItems} />;
        };

        return (
          <React.Fragment key={item.id}>
            {componentConfig.render(item.props, renderZone)}
          </React.Fragment>
        );
      })}
    </div>
  );
};
