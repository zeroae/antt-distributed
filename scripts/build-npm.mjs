#!/usr/bin/env node
// Stages a publishable npm package for @zeroae/antt-distributed in dist/npm/.
//
// The package holds the libraries that package.json names under `antt.libraries`: the main library at
// its root and the classical library in `distributed-classical/`.
//
// In git (standalone dev), each antt-project.json mounts `.antt/lib` so `npx @zeroae/antt check src`
// works on a fresh clone with zero npm install.
// In the published npm package, these mounts point at the sibling `@zeroae/antt` peerDependency (in
// npm, yarn, bun, and pnpm): `../antt/lib` for the main library, and one more `../` for each folder
// that a library lies below the package root. So the package stays 100% read-only inside node_modules
// and works cleanly under both:
//   Option 1: direct `"distributed": "node_modules/@zeroae/antt-distributed"` mount
//   Option 2 (proposed, docs/npm-packaging.md §3): `"distributed": ".antt/pkg/distributed"` mount

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist", "npm");

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const writeJson = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n");

// 1. Copy README.md, LICENSE
for (const file of ["README.md", "LICENSE"]) {
  fs.copyFileSync(path.join(ROOT, file), path.join(OUT, file));
}

// 2. Emit clean package.json (strip repo-only dev scripts)
const pkg = readJson(path.join(ROOT, "package.json"));
delete pkg.scripts;
writeJson(path.join(OUT, "package.json"), pkg);

// 3. Copy each library's src/, and its antt-project.json with the mounts `.antt/lib…` rewritten for the
// read-only node_modules. Any other mount stays, such as the classical library's mount of the main one.
for (const folder of Object.values(pkg.antt.libraries)) {
  const from = path.join(ROOT, folder);
  const to = path.join(OUT, folder);
  fs.cpSync(path.join(from, "src"), path.join(to, "src"), { recursive: true });
  // From `@zeroae/antt-distributed/<folder>` to `@zeroae/antt/lib`.
  const anttLib = path.posix.relative(path.posix.join("antt-distributed", folder), "antt/lib");
  const project = readJson(path.join(from, "antt-project.json"));
  for (const [name, mount] of Object.entries(project.mounts || {})) {
    if (mount === ".antt/lib" || mount.startsWith(".antt/lib/")) {
      project.mounts[name] = anttLib + mount.slice(".antt/lib".length);
    }
  }
  writeJson(path.join(to, "antt-project.json"), project);
}

console.log(`Staged publishable npm package at ${OUT}`);
