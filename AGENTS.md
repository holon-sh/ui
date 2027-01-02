# Holon Design

The brand is what `assets/styles.css` defines: grey paper, Libre Caslon Text for
headings and the reading voice, Roboto Mono for everything else, the drawn Holon
marks, and blue only for focus, selection and progress. Use the role tokens
(`--paper`, `--ink`, `--muted`, `--fill`, …), never the raw palette, so light and
dark both follow.

Keep product pages, copy, routes, data and authorization in the applications.
`src/props.ts` declares each shared component's props once, and React and HTML
both follow from it. Everything here is Holon's own work, apart from
the fonts, so don't copy in code, icons or motion from other projects.

Before using UI SDK, read `node_modules/@ui-sdk/react/docs/llms.txt` and the
component pages it links. Compose its parts instead of hand-rolling menus, tabs,
dialogs, resizing or keyboard handling.

Run the checks in the README before pushing. For visible changes, look at the
design library at desktop and phone widths, in light and dark.
