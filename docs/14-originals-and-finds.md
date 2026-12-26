# 14 — Uiverse Originals and Finds

Two kinds of content that aren't captures of other people's sites.

## Uiverse Originals

Interactive pieces made here: widgets, loaders, generative backgrounds, hero templates. They run
live on their detail page, their code is the file itself, and they're free to use under MIT. They
are first-party, so unlike captures they can show code (docs/07 §5.1).

- **The piece:** `public/craft/<slug>.html`. One self-contained file: inline CSS and JS, no
  requests, no inline `on…=` handlers, and a `prefers-reduced-motion` rule if anything moves. The
  first comment names it and carries the licence line. `src/lib/craft.test.ts` checks all of this.
- **The record:** an entry in `src/content/craft.json`. It holds the title and description in
  English and Arabic, the taxonomy (category, industry, style, component type), the palette, and
  how to take the poster.
- **The poster:** `npm run craft:posters` photographs each piece for its feed card, after its wait,
  hover, click or typing, and writes `public/craft/posters/<slug>.jpg`.

To add one: write the HTML, add its record, run `npm run craft:posters -- <slug>`, check it at
`/component/o-<slug>` (or `/screen/o-<slug>` for a hero), then run `npm test`.

Pieces are served from `/craft/*` with their own headers (`next.config.ts`). Only this site may
frame them, and they're sandboxed (scripts, no storage or cookies) even when opened on their own. A form's
script can answer a submit, but no form can send anything, and no piece can make a request.

### React versions

The most used components also come as React: `src/registry/<slug>.tsx`, one TypeScript file that
imports nothing but React 19 and carries its own CSS. `npm run registry` packs each into
`public/r/<slug>.json`, a shadcn registry item. The code panel shows that file, and
`npx shadcn@latest add https://www.uiverse.tech/r/<slug>.json` installs it.

To add one: write the file under the same slug as the original, set `"react": true` on its record,
run `npm run registry`, then `npm test` (`src/lib/registry.test.ts`). Classes and keyframes start
with `uv-`, and the variables people may set are `--uv-accent`, `--uv-radius` and so on, because a
shadcn project already defines `--accent` and `--radius`. Its reset clears heading weights and list
markers, so set those yourself.

A complete website is a folder instead, `src/registry/site-<name>/`, packed into one item with
several files:

- a file per page, `layout.tsx`, `site.css`, and data or artwork files where the site needs them;
- `site.tsx`, the whole site as one component for any React app, with the page after the `#`;
- `app/`, the same pages as real Next.js routes. The shadcn CLI only installs these in a Next.js
  project, under `app/<name>/`.

`src/registry/_site/` holds what the sites share: the router, `useKept` (keeps a value while you
move between pages) and `useToday`. `npm run registry` copies in the router and only the helpers a
site imports, so an installed site has no outside parts. The code panel lists the files and shows
one at a time.

### Vue and Svelte versions

`ports/vue/<slug>/` and `ports/svelte/<slug>/` hold the same pieces as Vue 3.5 and Svelte 5
components: a folder with the component, its CSS file, an example and any helper files. `"ports": true` on a
record says it has both. `npm run registry` packs them into `public/r/vue/` and `public/r/svelte/`:

- `npx shadcn-vue@latest add https://www.uiverse.tech/r/vue/<slug>.json` puts the folder in the
  project's components.
- `npx shadcn-svelte@latest add https://www.uiverse.tech/r/svelte/<slug>.json` does the same under
  `$lib/components`. This one needs `npx shadcn-svelte@latest init` to have run.

`npm run ports` writes them from the React files (`scripts/ports/README.md`), so don't edit them by
hand. After changing a React version that has ports, run `npm run ports -- <slug>`. `ports/` is
outside `src/` because this app can't compile it, so `tsc` and ESLint skip it, and
`npm test` checks only that the packed files match, what they import and their CSS. The complete
websites have no ports yet.

### Complete websites

`"complete": true` on a record lists it at `/websites`. It's for sites with every page built, not a
home page alone.

### Looks

A look is a visual idea that several designs share, whatever they're for: isometric worlds, giant type,
cut-out cards and so on. `"look": "<slug>"` on a record files it at `/looks/<slug>` and under the Look
filter in Web, Apps and Components. The list, with what makes each one work, is `LOOKS` in
`src/lib/taxonomy.ts`. To add a look, add it there and give it at least three designs. The page, the
filters, Explore and the sitemap read from the list. File a design under a look only when the look is
the idea it's built on, not because it has one of its traits.

### Lifestyle and Sections

These two pages work like Looks, and the three share a switch at the top (`src/components/feed/Collection.tsx`).

- **Lifestyle** files a design by what it's for in someone's day: `"life": "<slug>"` on a record, from
  `LIFESTYLE` in `src/lib/taxonomy.ts`. A design can have both a look and a lifestyle topic.
- **Sections** needs no field of its own. It lists every component whose type is a part of a website page,
  captured or original. `SECTIONS` in the same file sets which types those are and their order. Each
  needs at least one original, whose poster is the tile's picture.

## Finds

Work by other designers, shown with their permission. Nothing is collected from the web.

1. A creator fills in `/finds/submit`: the work's link, an image link, their name and page, and
   tags. They also confirm the work is theirs and that Uiverse may show it.
2. The submission reaches the operator's inbox the same way takedown requests do (`lib/inbox.ts`:
   `TAKEDOWN_WEBHOOK_URL` and/or the Resend takedown email). In development it's saved to
   `.finds/submissions.jsonl`.
3. To approve it, run the `npm run finds:add -- …` line at the end of the message. It downloads the
   image, keeps a copy at most 1200px wide in `public/finds/`, and adds the record to
   `src/content/finds.json`.
4. Commit those two files and deploy.

To remove a find, delete its record and its image. Reply to the creator either way: the submission
email's reply-to is their address.
