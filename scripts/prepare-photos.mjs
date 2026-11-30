/**
 * Prepare the home page photos from full-size originals.
 *
 *   node scripts/prepare-photos.mjs --portrait /path/to/portrait.jpg --header /path/to/landscape.jpg
 *   node scripts/prepare-photos.mjs --gallery /path/to/folder
 *
 * Any flag may be left out. Every output has its metadata (camera, GPS)
 * stripped, which sharp does by default.
 *
 *   src/assets/portrait/portrait.jpg  square, 1400 × 1400, with the hallway around
 *     the figure: the home page fades its edges into the masthead, so the room
 *     at the sides is what fades, not the shoulders. The box is in the pixels
 *     of salk_postdoc_2026_04_043.jpg (4000 × 2667); with another photo, keep
 *     the figure centred with space on either side.
 *   src/assets/header/alpenglow.jpg   the masthead, 3200 px wide, uncropped.
 *     Astro makes the AVIF and WebP sizes from it at build time.
 *   --gallery: each JPEG in the folder becomes src/assets/photos/<name>.jpg, at
 *     most 3200 px wide and 2400 px tall (a photo never shows taller than the screen), with a stub entry in src/content/photos/
 *     (title, place and alt text to fill in; the date comes from the camera).
 *     A photo that already has an entry is skipped, so the folder can be run
 *     again as it grows.
 */
import sharp from "sharp";
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: { portrait: { type: "string" }, header: { type: "string" }, gallery: { type: "string" } },
});
if (!values.portrait && !values.header && !values.gallery) {
  console.error("Usage: node scripts/prepare-photos.mjs [--portrait photo.jpg] [--header photo.jpg] [--gallery folder]");
  process.exit(1);
}

const assets = new URL("../src/assets/", import.meta.url);

async function write(pipeline, relative) {
  const target = new URL(relative, assets);
  await mkdir(new URL(".", target), { recursive: true });
  const info = await pipeline.jpeg({ quality: 84, mozjpeg: true }).toFile(target.pathname);
  console.log(`${relative}: ${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB`);
}

if (values.portrait) {
  await write(
    sharp(values.portrait).extract({ left: 820, top: 0, width: 2667, height: 2667 }).resize(1400, 1400),
    "portrait/portrait.jpg",
  );
}
if (values.header) {
  await write(sharp(values.header).rotate().resize({ width: 3200 }), "header/alpenglow.jpg");
}
if (values.gallery) {
  const entries = new URL("../src/content/photos/", import.meta.url);
  await mkdir(entries, { recursive: true });
  const files = (await readdir(values.gallery)).filter((f) => /\.jpe?g$/i.test(f)).sort();
  let order = (await readdir(entries)).filter((f) => f.endsWith(".md")).length;
  for (const file of files) {
    const id = basename(file, extname(file)).toLowerCase();
    const entry = new URL(`${id}.md`, entries);
    if (await exists(entry)) {
      console.log(`${file}: has an entry, skipped`);
      continue;
    }
    const source = join(values.gallery, file);
    await write(sharp(source).rotate().resize({ width: 3200, height: 2400, fit: "inside" }), `photos/${id}.jpg`);
    const date = (await cameraDate(source)) ?? new Date().toISOString().slice(0, 10);
    order += 1;
    await writeFile(
      entry,
      [
        "---",
        `title: "${id}"`,
        'place: ""',
        `date: ${date}`,
        `image: ../../assets/photos/${id}.jpg`,
        'alt: ""',
        `order: ${order}`,
        "---",
        "",
      ].join("\n"),
    );
    console.log(`  wrote src/content/photos/${id}.md: fill in its title, place and alt text`);
  }
}

async function exists(url) {
  try {
    await access(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * The day the photo was taken, as YYYY-MM-DD: the earliest date in its EXIF,
 * since editors such as Lightroom add later ones (the date of the edit).
 */
async function cameraDate(file) {
  const { exif } = await sharp(await readFile(file)).metadata();
  const dates = [...(exif?.toString("latin1").matchAll(/(\d{4}):(\d{2}):(\d{2}) \d{2}:\d{2}:\d{2}/g) ?? [])]
    .map((m) => `${m[1]}-${m[2]}-${m[3]}`)
    .sort();
  return dates[0];
}
