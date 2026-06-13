import { Render } from "@measured/puck";

import { config } from "./config";
import "./puck.css";

interface PuckRendererProps {
  data: any;
}

export function PuckRenderer({ data }: PuckRendererProps) {
  if (!data) return null;
  return (
    <div className="puck-render-container">
      <Render config={config} data={data} />
    </div>
  );
}
