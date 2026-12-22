#!/usr/bin/env node
// Stages a publishable npm package for @zeroae/antt-distributed in dist/npm/.
//
// In git (standalone dev), antt-project.json mounts `.antt/lib` so `npx @zeroae/antt check src`
// works on a fresh clone with zero npm install.
// In the published npm package, antt-project.json mounts `../antt/lib` (resolved via the sibling
// `@zeroae/antt` peerDependency in npm, yarn, bun, and pnpm) so the package stays 100% read-only
// inside node_modules and works cleanly under both:
//   Option 1: direct `"distributed": "node_modules/@zeroae/antt-distributed"` mount
//   Option 2 (proposed, docs/npm-packaging.md §3): `"distributed": ".antt/pkg/distributed"` mount

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist", "npm");

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// 1. Copy src/, README.md, LICENSE
fs.cpSync(path.join(ROOT, "src"), path.join(OUT, "src"), { recursive: true });
for (const file of ["README.md", "LICENSE"]) {
  fs.copyFileSync(path.join(ROOT, file), path.join(OUT, file));
}

// 2. Rewrite antt-project.json mounts from `.antt/lib` -> `../antt/lib` for read-only node_modules
const project = JSON.parse(fs.readFileSync(path.join(ROOT, "antt-project.json"), "utf8"));
const publishedMounts = {};
for (const [k, v] of Object.entries(project.mounts || {})) {
  if (v === ".antt/lib") publishedMounts[k] = "../antt/lib";
  else if (v.startsWith(".antt/lib/")) publishedMounts[k] = `../antt/lib/${v.slice(".antt/lib/".length)}`;
  else publishedMounts[k] = v;
}
const publishedProject = { ...project, mounts: publishedMounts };
fs.writeFileSync(path.join(OUT, "antt-project.json"), JSON.stringify(publishedProject, null, 2) + "\n");

// 3. Emit clean package.json (strip repo-only dev scripts)
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
delete pkg.scripts;
fs.writeFileSync(path.join(OUT, "package.json"), JSON.stringify(pkg, null, 2) + "\n");

console.log(`Staged publishable npm package at ${OUT}`);
