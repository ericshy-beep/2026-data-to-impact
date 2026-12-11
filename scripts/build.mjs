#!/usr/bin/env node
/**
 * Production build: validate the source tree, then copy only deployable
 * static files into dist/. No bundler, no runtime dependencies.
 */
import { rm, mkdir, cp, readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

const required = [
  "index.html",
  ".nojekyll",
  "assets/css/styles.css",
  "assets/js/content.js",
  "assets/js/app.js",
  "assets/img/favicon.svg",
  "assets/img/raul.svg"
];

async function main() {
  for (const file of required) {
    const info = await stat(path.join(root, file)).catch(() => null);
    if (!info || !info.isFile()) {
      throw new Error(`Missing required file: ${file}`);
    }
  }

  const index = await readFile(path.join(root, "index.html"), "utf8");
  if (!index.includes('lang="en"')) throw new Error("index.html is missing lang=\"en\"");
  if (!index.includes('id="main"')) throw new Error("index.html is missing the main landmark");
  if (/src="https?:\/\//.test(index) || /href="https?:\/\/[^"]+\.(js|css)"/.test(index)) {
    throw new Error("External script or stylesheet dependency found in index.html");
  }

  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  await cp(path.join(root, "index.html"), path.join(dist, "index.html"));
  await cp(path.join(root, ".nojekyll"), path.join(dist, ".nojekyll"));
  await cp(path.join(root, "assets"), path.join(dist, "assets"), { recursive: true });

  const files = await walk(dist);
  let bytes = 0;
  for (const file of files) bytes += (await stat(file)).size;

  console.log("Build complete: dist/");
  console.log(`Files: ${files.length}`);
  console.log(`Size:  ${(bytes / 1024).toFixed(1)} KB (uncompressed)`);
  for (const file of files) {
    console.log("  " + path.relative(root, file).replaceAll("\\", "/"));
  }
}

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

main().catch((error) => {
  console.error("Build failed:", error.message);
  process.exit(1);
});
