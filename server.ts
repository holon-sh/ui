import { App } from "holon-sh";

export default new App({
  name: "io.github.holon-sh/brand",
  version: "0.0.4",
  description: "Holon design library",
  page: new URL("./brand/dist/", import.meta.url),
  handler: { legacy: "reject" },
});
