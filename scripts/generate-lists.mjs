// Regenerates the file-list JSONs in assets/lists from directory contents.
// Run after adding/removing audio or image assets: npm run generate-lists
// - assets/lists/meow-sounds.json   <- assets/audio/meow_sounds/*.mp3
// - assets/lists/playlist.json       <- assets/audio/playlist/*.mp3
// - assets/lists/negruta-images.json <- assets/images/negruta/*.{jpg,jpeg,png,gif,webp}
// Entries are stored as site-relative paths, sorted alphabetically for stable diffs.
// cat-jokes.json is hand-written content and intentionally NOT regenerated here.

import { readdirSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

function listFiles(dir, { exts } = {}) {
  const prefix = `${dir}${sep}`.replace(/\\/g, "/");
  return readdirSync(join(root, dir))
    .filter((name) => {
      if (exts)
        return exts.includes(name.slice(name.lastIndexOf(".")).toLowerCase());
      return true;
    })
    .map((name) => `${prefix}${name}`.replace(/\\/g, "/"))
    .sort((a, b) => a.localeCompare(b));
}

const lists = [
  {
    file: "assets/lists/meow-sounds.json",
    entries: listFiles("assets/audio/meow_sounds", { exts: [".mp3"] })
  },
  {
    file: "assets/lists/playlist.json",
    entries: listFiles("assets/audio/playlist", { exts: [".mp3"] })
  },
  {
    file: "assets/lists/negruta-images.json",
    entries: listFiles("assets/images/negruta", { exts: IMAGE_EXTS })
  }
];

for (const { file, entries } of lists) {
  writeFileSync(
    join(root, file),
    `${JSON.stringify(entries, null, 2)}\n`,
    "utf8"
  );
  console.log(`${file}: ${entries.length} entries`);
}
