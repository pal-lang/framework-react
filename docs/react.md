# framework/react: what PAL reads of React components

The React plugin reads components written in JSX, so the values and handlers a tag names count as
uses in refs, context and survey. It is preinstalled and on for every TypeScript and JavaScript
source, with no frameworks line: it states no entries, and a source that names it gains none.

RIGHT   onClick={save} in a .tsx file: pal-cli refs src/actions.ts::save --up lists that use
WRONG   frameworks = ["react"] on a source to have its tags read: they are read without it

Read, in a .tsx, .jsx or .js file that holds a tag:

- a component tag (<Button>, or <Widgets.Button> through a namespace import) as a use of the
  function, class, variable or import it names; a lowercase or dashed tag (<button>) is an element
- a name inside a JSX expression or spread ({title}, {...props}), or passed as an argument there
  (onClick={() => schedule(clear)}), as a use of what it names
- under an attribute named on and a capital (onClick, onSubmit) such a use is an event handler;
  under any other, a binding
- what a name is, in the scope JSX sees: an import, or a function, class or variable the file
  declares (export in front or not) that PAL lists as a symbol; a parameter, a callback's own
  included, shadows it

Not read:

- a call or a dotted access inside JSX (save(), props.onClick): the TypeScript plugin reads them
  as written calls and accesses
- a .ts file (it holds no JSX), and a file that does not parse
- what props pass on at run time, context, hooks, and the component a value holds
