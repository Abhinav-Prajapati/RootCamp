import React from "react";
import type { BuilderConfig, BuilderStateJSON } from "../types";

interface RendererProps {
  config: BuilderConfig;
  data: BuilderStateJSON;
}

export const Renderer: React.FC<RendererProps> = ({ config, data }) => {
  return (
    <div className="w-full">
      {data.content.map((item) => {
        const componentConfig = config.components[item.type];
        if (!componentConfig) {
          return <div key={item.id} className="text-red-500">Unknown component: {item.type}</div>;
        }

        return (
          <React.Fragment key={item.id}>
            {componentConfig.render(item.props)}
          </React.Fragment>
        );
      })}
    </div>
  );
};
