/**
 * The React framework plugin (framework contract 2): it reads components written in JSX and TSX, and states no entries.
 * Its reader is on for every TypeScript and JavaScript source, with no `frameworks` line.
 */
import { readFileSync } from "node:fs";
import type { FrameworkSpec } from "@pal-lang/sdk/framework";
import { react } from "./react.js";

const spec: FrameworkSpec = {
  nativeComponents: [react],
  // After Vue's format (10), before Angular (30): the order the language's topic lists their guides in, and the readers
  // run in.
  componentOrder: 20,
  topic: readFileSync(new URL("../../docs/react.md", import.meta.url), "utf8"),
};

export default spec;
