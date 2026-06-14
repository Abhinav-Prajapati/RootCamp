import type { ReactNode } from "react";

export type FieldType = "text" | "number" | "select" | "boolean" | "textarea";

export interface FieldConfig {
  type: FieldType;
  label?: string;
  options?: { label: string; value: string | number }[]; // For select type
  defaultValue?: any;
}

export interface ComponentConfig<Props = any> {
  render: (props: Props) => ReactNode;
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
}

export interface BuilderStateJSON {
  content: ComponentState[];
}
