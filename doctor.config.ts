import { defineConfig } from "react-doctor/api";

export default defineConfig({
  lint: true,
  rules: {
    "react-doctor/no-array-index-as-key": "off",
  },
});
