import { frameworkConformance } from "@pal-lang/sdk/testing";
import spec from "../src/index.js";
// The template engine it needs, given as pal-cli gives it (the kit's `needs`): JSX uses reach refs through it.
import engine from "@pal-lang/tpl-engine-jsx";

frameworkConformance(spec, { sources: new URL("../../conformance/", import.meta.url), languages: ["typescript"], needs: { "tpl-engine/jsx": engine } });
