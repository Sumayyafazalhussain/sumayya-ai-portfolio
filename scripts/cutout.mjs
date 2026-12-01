// Removes the photo background: public/profile.png -> public/profile-cutout.png
// Run: node scripts/cutout.mjs
import { removeBackground } from "@imgly/background-removal-node";
import { readFile, writeFile } from "node:fs/promises";

const src = new URL("../public/profile.png", import.meta.url);
const out = new URL("../public/profile-cutout.png", import.meta.url);

const input = new Blob([await readFile(src)], { type: "image/png" });
const blob = await removeBackground(input, { model: "medium", output: { format: "image/png", quality: 1 } });
await writeFile(out, Buffer.from(await blob.arrayBuffer()));
console.log("wrote public/profile-cutout.png");
