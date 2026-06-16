import type { ReactNode } from "react";

export type FieldType = "text" | "number" | "select" | "boolean" | "textarea" | "slider";

export interface FieldConfig {
  type: FieldType;
  label?: string;
  options?: { label: string; value: string | number }[]; // For select type
  min?: number; // For slider
  max?: number;
  step?: number;
  defaultValue?: any;
}

export interface ComponentConfig<Props = any> {
  render: (props: Props, renderZone?: (zoneName: string) => ReactNode) => ReactNode;
  fields: Record<keyof Props, FieldConfig>;
  defaultProps?: Partial<Props>;
}

export interface BuilderConfig {
  components: Record<string, ComponentConfig>;
}

export interface ComponentState {
  id: string;
  type: string;
  props: Record<string, any>;
  zones?: Record<string, ComponentState[]>;
}

export interface BuilderStateJSON {
  content: ComponentState[];
}
