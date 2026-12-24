# React → Vue and Svelte

`ports/vue` and `ports/svelte` are written by this converter from `src/registry/<slug>.tsx`. Don't
edit them by hand: the next run would undo it.

```
npm run ports                     # every piece in ports/vue
npm run ports -- button-kit       # one or a few, also for a new piece
```

It works in `.ports.nosync/` (not in git; the first run installs Vue, Svelte and their type
checkers there), type-checks both results, and copies them to `ports/` only if there are no errors
or warnings. Then it packs the registry. For a new piece, set `"ports": true` in `craft.json` too.

- `port.cjs` converts. React has no exact match for some things, so read its output for a new piece.
- `pre/<slug>.cjs` rewrites a piece's React source first, where it uses something the converter
  can't. `post/<slug>.cjs` corrects the result. Both stop with an error if the text they look for
  has changed.
- `heads.cjs` puts the usage notes at the top of each file into the framework's own syntax.
- `bang.cjs` and `ignore.cjs` mark what the type checkers can't know.

Type checks don't show that a piece behaves the same. Open it in a Vue and a Svelte app next to the
React one: click it, use the keyboard, and turn on reduced motion.
