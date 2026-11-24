/**
 * Prepare the home page photos from full-size originals.
 *
 *   node scripts/prepare-photos.mjs --portrait /path/to/portrait.jpg --header /path/to/landscape.jpg
 *
 * Either flag may be left out. Both outputs have their metadata (camera, GPS)
 * stripped, which sharp does by default.
 *
 *   src/assets/portrait/portrait.jpg  square, 1400 × 1400, with the hallway around
 *     the figure: the home page fades its edges into the masthead, so the room
 *     at the sides is what fades, not the shoulders. The box is in the pixels
 *     of salk_postdoc_2026_04_043.jpg (4000 × 2667); with another photo, keep
 *     the figure centred with space on either side.
 *   src/assets/header/alpenglow.jpg   the masthead, 3200 px wide, uncropped.
 *     Astro makes the AVIF and WebP sizes from it at build time.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: { portrait: { type: "string" }, header: { type: "string" } } });
if (!values.portrait && !values.header) {
  console.error("Usage: node scripts/prepare-photos.mjs [--portrait photo.jpg] [--header photo.jpg]");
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
