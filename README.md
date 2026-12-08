# @pal-lang/framework-react

The [PAL](https://github.com/pal-lang) framework plugin for React. It reads components written in JSX, so the values and event handlers a tag names count as uses in `pal-cli refs`, `context` and `survey`. It states no entries: a component is not an entry point.

Preinstalled with [`pal-cli`](https://github.com/pal-lang/cli/blob/main/README.md), and on for every TypeScript and JavaScript source without a `frameworks` line (framework contract 2's `nativeComponents`). `pal-cli docs framework/react` says what it reads; its reader's guide also follows `pal-cli docs lang/typescript`. Not released yet.

What it reads, in a `.tsx`, `.jsx` or `.js` file that holds a tag:

- component tags (`<Button>`, `<Widgets.Button>` through a namespace import) as uses of the function, class, variable or import they name;
- names in JSX expressions and spreads (`{title}`, `{...props}`), arguments inside them included, as uses; under an `on` attribute (`onClick`) an event handler, else a binding;
- names bound in the file's own scope only: an import, or a declared function, class or variable, `export` in front or not. A parameter shadows the outer name.

What it does not read: calls and dotted accesses inside JSX (the TypeScript plugin reads them as written sites), `.ts` files, files that do not parse, and anything decided at run time (props passed on, context, hooks, a component held in a value).

- `src/react.ts` is the reader: the JSX template engine it needs ([`@pal-lang/tpl-engine-jsx`](https://github.com/pal-lang/tpl-engine-jsx/blob/main/README.md), `tpl-engine/jsx`) parses the file and walks JSX in its lexical scope; React says which uses are events, and each use is matched to a symbol of the TypeScript plugin's scan by its declaration's position, or to an import.
- `componentOrder` 20 puts its guide and reader after Vue's format (10) and before Angular's (30).
- `test/` holds its own tests and the framework kit (`components/references` from `conformance/`; `entries/found` and the other entries and http cases are skipped: it states no entries).
- To work on it: `npm install`, then `npm test`.
