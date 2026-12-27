import { defineConfig } from "vite";

// The design library, which imports the package as an app would. tsconfig.json
// points those imports at the source.
export default defineConfig({
  root: "brand",
  base: "./",
  resolve: { tsconfigPaths: true },
});
