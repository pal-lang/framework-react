import type { NeededPlugins } from "@pal-lang/sdk";
import type { ComponentReference, FileScan, NativeComponent, Position } from "@pal-lang/sdk/lang";
import type { RegionUse } from "@pal-lang/sdk/tpl-engine";

/** The template engine that reads JSX: a package of its own, reached through `needs`. */
const ENGINE = "tpl-engine/jsx";

const before = (a: Position, b: Position) => a.line - b.line || a.col - b.col;

/**
 * The code a JSX use names, from where the engine says its declaration starts: the import that binds it (a member of a
 * namespace import for `<Panel.Header>`), or the one symbol of that name the code scan starts there or after, the
 * earliest. None for a use the engine resolved to no declaration.
 */
function target(use: RegionUse, scan: FileScan): ComponentReference["target"] | null {
  const decl = use.declaration;
  if (!decl) return null;
  const imported = scan.imports.find(({ local, line }) => local === use.name && line === decl.line);
  if (imported) {
    if (use.member) return imported.name === null ? { imported: { ...imported, name: use.member } } : null;
    return { imported };
  }
  if (use.member) return null;
  const after = scan.symbols.filter((symbol) => symbol.name === use.name && before(decl, symbol.range.start) <= 0);
  const first = after.reduce<typeof after[number] | undefined>((best, symbol) => (!best || before(symbol.range.start, best.range.start) < 0 ? symbol : best), undefined);
  if (!first || after.filter((symbol) => before(symbol.range.start, first.range.start) === 0).length !== 1) return null;
  return { symbol: first.id };
}

/**
 * The reader of React components: the whole JSX or TSX file is read by the engine it needs (`tpl-engine/jsx`); React's
 * own are which uses are events (an `onX` attribute) and which code each name is. Without the engine no JSX is read.
 */
export const react: NativeComponent = {
  guide: "React JSX/TSX: `refs` can locate component tags and lexically bound JSX values or event\nhandlers. Runtime props and dispatch require project inspection.\nRead by the React framework plugin, preinstalled. More: pal-cli docs framework/react",
  matches: (path, text) => /\.(?:tsx|jsx|js)$/.test(path) && /<[\p{ID_Start}_$>]/u.test(text),
  references(path, text, scan, _read, needed?: NeededPlugins) {
    const engine = needed?.regionReader(ENGINE) ?? null;
    if (engine === null) return [];
    const refs: ComponentReference[] = [];
    for (const use of engine.read({ text, path })) {
      const found = target(use, scan);
      const kind = /^on[A-Z]/.test(use.label) ? "event" : "binding";
      if (found) refs.push({ binding: { name: use.member ?? use.name, position: use.position, kind, label: use.label }, target: found });
    }
    return refs;
  },
};
