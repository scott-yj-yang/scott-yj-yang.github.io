# scottyang.org

Personal website for Yuanjia (Scott) Yang — PhD student in Neurosciences at UC San Diego.

Built with [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com), and [MDX](https://mdxjs.com). Deployed to [GitHub Pages](https://pages.github.com) at [scottyang.org](https://scottyang.org).

## Development

```bash
pnpm install
pnpm dev          # start dev server at localhost:4321
pnpm build        # build static site to dist/
pnpm preview      # preview built site locally
pnpm check        # type-check Astro files
```

## Content

- **Papers:** `src/content/papers/` — one `.mdx` per publication. Set `selected: true` to show it on the home page; `note` adds text after the venue (for example `Oral`); `order` sets its position within its year, lowest first.
- **Talks:** `src/content/talks/` — one `.mdx` per poster/talk. The home page lists the three newest. Optional `photo` (a 4:3 image in `src/assets/talks/`, with `photoAlt`) adds a "Photo" toggle that opens the picture; `post` links to a post about it.
- **Research software:** `src/content/research-code/` — one `.mdx` per tool. `featured: true` puts one at the top of the home page: its `headline` and `lede` on the left, its `cover` image on the right, and its `clip` (a short silent video in `public/media/`: MP4, optional WebM, and a poster image) underneath. On the project's own page the headline and cover lead, and the text places the clip with `<Clip {...frontmatter.clip} />`.
- **Projects:** `src/content/projects/` — one `.mdx` per side project
- **Writing:** `src/content/writing/` — blog posts in MDX
- **News:** `src/content/news/` — short dated items for the home page
- **Photography:** `src/content/photos/` — one `.md` per photograph (title, place, date, alt text, `order`), shown in the gallery above the home page's landing. To add photos, put the originals in a folder and run `node scripts/prepare-photos.mjs --gallery <folder>`: it resizes them, strips camera and GPS data, and writes a stub entry for each new one to fill in. The entry with `masthead: true` is the landing's photo and the wall's first tile. Write the story behind a photograph in its entry's body; it shows when someone selects the photo.
- **Name, links, menu, interactive demos:** `src/data/site.ts`
- **CV:** `src/pages/cv.astro` + `public/cv/Yuanjia-Scott-Yang-CV.pdf`. The page takes its publications and presentations from the papers and talks above; its other sections are lists at the top of the file.

## Design

The structure follows the Talmo Lab site ([talmolab/lab-website](https://github.com/talmolab/lab-website)):
one wide container (`.wrap`, 1280 px) and one recurring section shape, the ledger (`Section`):
a narrow column naming the section (heading with a `#` link, a line on it, a "more →" link),
sticky on wide screens, beside the column that holds it, sections parted by hairlines. The
header has the menu with a sliding underline, site search (`/` or ⌘K; `SearchDialog` over
`/search.json`, built from the content) and the theme toggle, folding behind a Menu button on
phones; the footer has columns and a "Last updated" line. Figures are lettered panels (`.figs`),
short lists are `.rows`, publications are `PubItem`. Pages that are lists of sections pass
`wide` to `BaseLayout`; reading pages and the demos keep one column.

One typeface (Inter), with Avenir Next for the name on the home page (Apple devices; Inter
elsewhere). The Chinese name is in my own hand: `scripts/handwritten-name.py` cuts a PDF of it
(pen strokes) into one SVG per character in `src/assets/name/`. The colours come from
the masthead photo (alpenglow on a granite cliff): near-black text, a deep granite blue
for headings and links, and alpenglow orange for highlights only (`glow` for marks and
rules, `glow-ink` for small orange text). They are tokens at the top of
`src/styles/global.css`, with dark-mode values beside them; pages use them through
utilities such as `text-muted`, `text-faint`, `border-rule`, `text-accent` and
`text-glow-ink`. Shared pieces are in `src/components/`: `Section` (a ledger),
`PubItem`, `TalkEntry`, `NewsItem`, `LinkList`, `Tags`, `Prose` (long-form text), `Clip` (a looping
video that plays only while on screen) and `Figure` (an image with a caption, for MDX pages).
`LoopDiagram`, `LoopStep` and `LoopLegend` draw the three-step sensorimotor-loop diagram on the
MIMIC-MJX page; the drawing is SVG that takes its colours from the same tokens.

The home page opens with a full-width masthead: the photo, with the name set in its sky
and each Chinese character centred under its pinyin syllable (`site.nameParts` in
`src/data/site.ts`). The portrait stands on the masthead's lower edge, half above it and
half below. The styles are
the `.masthead-*`, `.name-syllable` and `.intro-*` rules in `global.css`. Both photos are
prepared from the originals by `scripts/prepare-photos.mjs`, which also strips their
metadata.

The home page scrolls both ways from the landing: down for the research, up for the
photography (the page opens scrolled to the landing). Scrolling down, the masthead photo stays
pinned, enlarges, blurs and dissolves into the page's sky tint while the page slides over it.
Scrolling up, the reader first pulls through half a screen in which the page barely moves
(`--pull-length` and `--pull-give` in `global.css` set how far and how stiff), then the photo grows to
fill the screen; scrolling on, it shrinks into the first tile of a three-column wall of all the
photographs. Stopping partway through the pull springs back to the landing. Selecting a tile opens
the story behind that photograph: the body of its entry in `src/content/photos/`. Past the pull the
menu bar tucks away, and comes back when the pointer reaches the top edge. A rail down the right
edge is a table of contents, a map of the page and its scrollbar (drag the orange thumb), and at the
landing it invites the reader up. CSS scroll-driven animations do this
where the browser supports them, with a script fallback in `index.astro`; with reduced motion
everything simply scrolls. The design is in
`docs/superpowers/specs/2026-11-23-photography-gallery-design.md`.

The portrait is a button: pressing it slides a trans flag out from behind its upper-right
corner, and pressing again tucks it back. Its styles are the `.portrait-*` rules in
`global.css`; the click handler is at the end of `src/pages/index.astro`.

## Sync publications

Optionally pull new papers from Semantic Scholar:

```bash
pnpm run fetch-pubs
```

New papers are saved as `draft: true` stubs. Review and set `draft: false` to publish.

## Custom domain (scottyang.org)

DNS is managed via Cloudflare. Required records:

| Type | Name | Content |
|------|------|---------|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | scott-yj-yang.github.io |

In GitHub repo settings → Pages → set custom domain to `scottyang.org` and enable "Enforce HTTPS."
