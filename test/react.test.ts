import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import spec from "../src/index.js";
import { read } from "./scan.js";

const react = spec.nativeComponents![0]!;

test("React JSX resolves named imports, nested declarations and event handlers without capturing shadowed parameters", async () => {
  const text = `import { Button as Row } from "./widgets";
import * as Widgets from "./widgets";
function save() {}
const title = "ready";
function App() {
  function local() {}
  return <><Row onClick={save}>{title}</Row>
    <Widgets.Button onClick={local} />
    {[1].map((Row) => <Row onClick={() => save()} />)}
    {[1].map((save) => <button onClick={save} />)}</>;
}`;
  const { scan, refs } = await read(react, "App.tsx", text);
  assert.deepEqual(refs.map(({ binding, target }) => [
    binding.name, binding.kind, binding.position.line, "symbol" in target ? target.symbol : target.imported.name,
  ]), [
    ["Row", "binding", 7, "Button"], ["save", "event", 7, "save"], ["title", "binding", 7, "title"],
    ["Button", "binding", 8, "Button"], ["local", "event", 8, "App.local"],
  ]);
  assert.ok(scan.referenceSites.some(({ text, call }) => text === "save" && call));
});

test("React sees callback arguments and resolves namespace tags only through JSX lexical scope", async () => {
  const text = `import * as Labels from "./labels";
function schedule(callback: () => void) { callback(); }
function clear() {}
export function App() {
  return <><Labels.Status onClick={() => schedule(clear)} />
    {[{ Status: () => null }].map(Labels => <Labels.Status />)}</>;
}`;
  const { refs } = await read(react, "App.tsx", text);
  assert.deepEqual(refs.map(({ binding }) => [binding.name, binding.kind]), [["Status", "binding"], ["clear", "event"]]);
});

test("React resolves Unicode JSX names even when there are no ASCII tags in the file", async () => {
  const text = "function Étiquette() { return null; }\nfunction App() { return <Étiquette />; }";
  const { refs } = await read(react, "App.tsx", text);
  assert.deepEqual(refs.map(({ binding, target }) => [binding.position, target]), [
    [{ line: 2, col: 26 }, { symbol: "Étiquette" }],
  ]);
});

test("a .ts file is not read, and a file that does not parse gives no reference", async () => {
  assert.equal(react.matches("App.ts", "const a = <T,>(x: T) => x;"), false);
  const { refs } = await read(react, "Broken.tsx", "function save() {}\nexport const App = () => <button onClick={save}>;\n");
  assert.deepEqual(refs, []);
});

test("a use of a name the same file declares under export is matched as one declared without it", async () => {
  const text = [
    "export function save() {}",
    "export const reset = () => {};",
    "export let clear = () => {};",
    "export class Panel {}",
    "function keep() {}",
    "export const App = () => <Panel><form onSubmit={save} onReset={reset} onInput={clear} onBlur={keep} /></Panel>;",
    "",
  ].join("\n");
  const { refs } = await read(react, "App.tsx", text);
  assert.deepEqual(refs.map(({ binding, target }) => [binding.name, binding.kind, "symbol" in target ? target.symbol : null]), [
    ["Panel", "binding", "Panel"], ["save", "event", "save"], ["reset", "event", "reset"], ["clear", "event", "clear"], ["keep", "event", "keep"],
  ]);
});

test("a use of the file's default-exported function is matched by its name", async () => {
  const text = "export default function Badge() { return null; }\nexport function App() { return <Badge />; }\n";
  const { refs } = await read(react, "App.tsx", text);
  assert.deepEqual(refs.map(({ binding, target }) => [binding.name, binding.position, target]), [["Badge", { line: 2, col: 33 }, { symbol: "Badge" }]]);
});

test("the spec reads components only: no entries, its order after the language's own and before Angular's, a topic", () => {
  assert.equal(spec.queries, undefined);
  assert.deepEqual([spec.nativeComponents?.length, spec.components, spec.componentOrder], [1, undefined, 20]);
  assert.match(spec.topic!, /^# framework\/react: /);
  for (const line of spec.topic!.split("\n")) assert.ok(line.length <= 100, line);
  // The reader's guide follows the TypeScript plugin's topic, as it did when that plugin held the reader; it names this
  // plugin, which reads the components now.
  assert.equal(react.guide, "React JSX/TSX: `refs` can locate component tags and lexically bound JSX values or event\nhandlers. Runtime props and dispatch require project inspection.\nRead by the React framework plugin, preinstalled. More: pal-cli docs framework/react");
});

test("the plugin imports only its own files, Node's modules and its own dependencies", () => {
  const manifest = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as { dependencies: Record<string, string> };
  const dir = new URL("../src/", import.meta.url);
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".js"))) {
    const text = readFileSync(new URL(file, dir), "utf8");
    for (const [, name] of text.matchAll(/(?:from\s+|require\()["']([^"']+)["']/g)) {
      assert.ok(name!.startsWith("./") || name!.startsWith("node:") || Object.hasOwn(manifest.dependencies, name!), `${file} imports ${name}`);
    }
  }
});
