# Photography above the landing: design

**Date:** 2026-11-23
**Status:** Built (see Revisions)

## The idea

The home page opens on the landing (the alpenglow masthead, name, portrait). From there the
page goes two ways:

- **Scroll down:** research. This exists today; the masthead photo stays pinned, enlarges,
  blurs and fades into the page as the research slides up over it.
- **Scroll up:** photography. The same photo opens up into a full-screen gallery.

So the masthead photo is a hinge. Going down it recedes; going up it becomes the first photograph
of the gallery.

## What makes the NYT's scrolling stories feel smooth

These are the techniques worth borrowing, and the ones the masthead already uses:

1. **Native scrolling, never hijacked.** No wheel or touch interception and no smooth-scroll
   library. The reader sets the pace, and the page scrolls exactly as their device does.
2. **Pinned pictures, moving words.** A full-bleed picture stays put (`position: sticky`) while
   captions pass over it; the next picture fades in over the last.
3. **Only `transform` and `opacity` move**, tied to scroll position with CSS scroll-driven
   animations, so the browser animates them off the main thread. Blur is a pre-blurred copy
   fading in, never an animated filter.
4. **Pictures are ready before they are needed:** AVIF/WebP at the right sizes, a tiny blurred
   placeholder, async decoding, the next picture fetched while the current one is on screen.
5. **Restraint:** one effect per transition, quiet captions, no parallax tricks.

## Structure

- **Order:** on screen, the gallery sits above the landing and research below. In the HTML,
  the landing comes first, then research, then the gallery, so screen readers, keyboards and
  search engines meet the name and the research first. CSS (`order` in a flex column) puts the
  gallery above.
- **Opening at the landing, not the top:** `scroll-initial-target: nearest` on the masthead where
  supported (Chromium), plus a few lines of inline script that set the scroll position before
  first paint everywhere else. Back and forward restore the reader's place as usual.
  `/#photography` opens at the start of the gallery.
- **The hinge:** scrolling up from the landing, the masthead band grows to fill the screen,
  staying sharp, while the name fades. It is now plate 1.
- **Plates:** each photograph fills the screen, pinned. Scrolling on, the next plate fades in
  over it across about half a screen of scroll, with a slow 1.00 to 1.04 scale. A small caption
  (title, place, year) fades in at a lower corner: Inter, white, with a soft shadow.
- **Pacing:** every few plates, a pair (two upright photographs side by side) or a one-sentence
  interlude, so it reads as a photo essay rather than a carousel. At the very top, a quiet end
  card: "Photography", with an index of the series.
- **Upright photographs** on a wide screen sit centred on a blurred copy of themselves rather
  than being cropped to landscape.
- **Wayfinding:** a small fixed control at the edge, "↑ Photography · ↓ Research", that shows
  which side the reader is on and jumps to either.
- **Reduced motion:** a plain vertical sequence of photographs with captions. No pinning, no
  fades; jumps are instant.

## Performance

- The first screen costs nothing extra: gallery images load lazily, only once the reader
  starts upward.
- Each plate is at most about 350 KB (AVIF, 1920 px wide), with a 1 to 2 KB placeholder.

## Content

- A `photos` content collection in `src/content/photos/`: image, title, place, date,
  orientation, series, order, alt text.
- `scripts/prepare-photos.mjs` gets a `--gallery <folder>` mode that resizes the photos, strips
  camera and GPS metadata (location privacy), and writes the entries for captions to be filled in.

## Decisions and risks

- **Starting mid-page is unusual.** The Home key, tapping the iPhone status bar, or scrolling all
  the way up lands at the top of the gallery. That fits the idea, but it is not how most pages
  behave.
- **Alternative:** a separate `/photography` page, reached by scrolling up past the landing, with
  a view transition that grows the masthead photo into the gallery. Each page stays ordinary, but
  catching "scroll up past the top" means intercepting the wheel and touch at the top of the
  page, which is close to scroll hijacking and fights pull-to-refresh on phones.
  **Recommendation:** the single page.
- **Browser support:** scroll-driven animations run natively in Chromium-based browsers and newer
  Safari; elsewhere the same small script that drives the masthead takes over.

## Needed to build it

- The photographs (a folder of about 12 to 30 selects) and, for each, a title, place and year.
- Whether any place should stay vague.

## Revisions (2026-11-30)

- **Harder to enter.** Scrolling up from the landing first crosses a "pull": half a screen in
  which the page moves at 12% of the scroll, held by a scroll-driven translate (compositor-run,
  so it does not jitter). Only then does the hinge open the photo. Stopping short returns to the
  landing. Tunable: `--pull-length`, `--pull-give`.
- **A rail instead of the waypoint pill.** A table of contents down the right edge that maps the
  whole page: photographs above Home, research below, the reader's place as an orange thumb,
  labels on hover. Above Home, the pull segment: at the landing a small light drifts up it beside
  "Photography ↑"; while pulling, it fills.
- **The way down melts rather than fades.** The photo dissolves into the page's own sky tint
  (`--color-sky`), the top of the page carries that tint and eases to the page colour, and the
  photo's edge softens into a gradient as the page rises. At rest the edge stays crisp.
- **Browser support.** The pull and hinge drive elements outside their spacers, which needs
  `timeline-scope` as well as view timelines; where either is missing, the script fallback runs
  everything except the pull's friction (the page then moves normally through the pull).

### Later the same day

- **A wall, not a stack of plates.** Past the hinge the full-screen photo shrinks into the first
  tile of a three-column square grid, like a profile wall, with the title, count and places above
  it. The grid fills from the bottom up in the photos' `order` (the reader arrives from below), so
  the masthead photo's tile is the bottom-left one, nearest the hinge. The script maps the photo "cover" into a box easing from the screen to the tile
  over about half a screen of scrolling (less if the wall is short), then hands over to the tile.
- **Stories.** Each tile opens a dialog: the photograph, where and when, the title, and the body
  of its entry (a placeholder line until one is written). Previous/next buttons and arrow keys.
- **The menu tucks away in photography mode,** like the macOS Dock set to hide; the pointer at the
  top edge, or keyboard focus, brings it back on a frosted ground.
- **Spring-back.** A reader who stops partway through the pull is eased back to the landing.
- **The rail is the scrollbar.** The native scrollbar is hidden on the home page; the rail's
  thumb is sized to the screen's share of the page and can be dragged, and a click on the track
  jumps there.
