import { App } from "holon-sh";

export default new App({
  page: new URL("./brand/dist/", import.meta.url),
  handler: { legacy: "reject" },
});
