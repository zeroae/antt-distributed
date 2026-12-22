#!/usr/bin/env node
// End-to-end verification of the Option 1 + Option 2 (`.antt/pkg/<name>`) npm distribution format.
//
// Stages dist/npm/, packs it with `npm pack`, unpacks that tarball (the files `npm publish` would
// upload, not the staging folder) into an isolated scratch consumer beside `@zeroae/antt`, makes
// `node_modules/@zeroae/antt-distributed` READ-ONLY (simulating pnpm), and checks both consumer
// modes with `--no-cache` and zero writes into node_modules:
//   Mode 1 (works today): "distributed": "node_modules/@zeroae/antt-distributed"
//   Mode 2 (proposed, docs/npm-packaging.md §3): "distributed": ".antt/pkg/distributed", with
//     the link made by this test from `package.json#antt`.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist", "npm");

function run(cmd, args, cwd) {
  execFileSync(cmd, args, { cwd, stdio: "inherit" });
}

function chmodRecursive(target, mode) {
  const st = fs.lstatSync(target);
  if (st.isSymbolicLink()) return;
  if (st.isDirectory()) {
    for (const entry of fs.readdirSync(target)) {
      chmodRecursive(path.join(target, entry), mode);
    }
  }
  fs.chmodSync(target, mode);
}

// Resolve installed @zeroae/antt home so tests run offline with zero extra downloads.
const anttHome = execFileSync("npx", ["-y", "@zeroae/antt", "home"], {
  cwd: ROOT,
  encoding: "utf8",
}).trim();
const anttBin = path.join(anttHome, "bin", "antt.js");

// 1. Build dist/npm/
run("node", [path.join(ROOT, "scripts", "build-npm.mjs")], ROOT);

// 2. Create isolated test consumer
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "antt-distributed-npm-test-"));
const nmScope = path.join(tmp, "node_modules", "@zeroae");
const pkgDir = path.join(nmScope, "antt-distributed");

try {
  // 3. Pack the tarball `npm publish` would upload
  console.log("\n=== npm pack ===");
  const packDir = path.join(tmp, "pack");
  fs.mkdirSync(packDir);
  run("npm", ["pack", "--pack-destination", packDir, DIST], ROOT);
  const tarballs = fs.readdirSync(packDir).filter((name) => name.endsWith(".tgz"));
  if (tarballs.length !== 1) {
    throw new Error(`expected one tarball in ${packDir}, found ${tarballs.length}`);
  }

  fs.mkdirSync(pkgDir, { recursive: true });
  // Symlink @zeroae/antt into node_modules/@zeroae/antt (matches npm/pnpm peerDependency layout)
  fs.symlinkSync(anttHome, path.join(nmScope, "antt"), "junction");
  // Unpack the tarball into node_modules/@zeroae/antt-distributed and make it READ-ONLY!
  run("tar", ["-xzf", path.join(packDir, tarballs[0]), "-C", pkgDir, "--strip-components=1"], tmp);
  // The consumer below reaches only the modules it imports, so hold the unpacked package to every
  // module of src/, byte for byte. Other files there (an editor's or the system's) are not the library.
  const listFiles = (dir, base = dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? listFiles(full, base) : [path.relative(base, full)];
    });
  const modules = listFiles(path.join(ROOT, "src")).filter((rel) => rel.endsWith(".antt"));
  if (modules.length === 0) throw new Error("no module found under src/");
  for (const rel of modules) {
    const packed = path.join(pkgDir, "src", rel);
    const same =
      fs.existsSync(packed) && fs.readFileSync(packed).equals(fs.readFileSync(path.join(ROOT, "src", rel)));
    if (!same) {
      throw new Error(`the packed tarball lacks src/${rel}, or holds another text for it`);
    }
  }
  chmodRecursive(pkgDir, 0o555);

  const consumerSrc = `from distributed.Consistency.Linearizability use Linearizable
from distributed.Impossibility.Cap use AtomicRegSpec, PartitionedAvailableProtocol, cap_impossibility, partitioned_history, read_only_history

pub cap_check : (P : PartitionedAvailableProtocol)
    → Linearizable {0, 0} (read_only_history P.n2_solo_val) (λ _. AtomicRegSpec)
    → Linearizable {0, 0} (partitioned_history P.n2_part_val) (λ _. AtomicRegSpec)
    → ⊥
cap_check = cap_impossibility
`;

  // ---- Mode 1: Direct node_modules mount (Option 1 — works today with unmodified @zeroae/antt) ----
  console.log("\n=== Mode 1: Direct node_modules mount (read-only package) ===");
  const m1 = path.join(tmp, "mode1");
  fs.mkdirSync(path.join(m1, "src"), { recursive: true });
  fs.writeFileSync(path.join(m1, "src", "Lib.antt"), "pub mod Check\n");
  fs.writeFileSync(path.join(m1, "src", "Check.antt"), consumerSrc);
  fs.writeFileSync(
    path.join(m1, "antt-project.json"),
    JSON.stringify(
      {
        name: "consumer_m1",
        mounts: {
          std: "../node_modules/@zeroae/antt/lib",
          native: "../node_modules/@zeroae/antt/lib/native",
          distributed: "../node_modules/@zeroae/antt-distributed",
        },
        "native-extensions": ["nat"],
      },
      null,
      2,
    ) + "\n",
  );
  run("node", [anttBin, "check", "--no-cache", "src"], m1);

  // ---- Mode 2: `.antt/pkg/<name>` discovery (Option 2 — proposed, link made by this test) ----
  console.log("\n=== Mode 2: .antt/pkg/<name> mount, link made by this test (read-only package) ===");
  const m2 = path.join(tmp, "mode2");
  fs.mkdirSync(path.join(m2, "src"), { recursive: true });
  fs.writeFileSync(path.join(m2, "src", "Lib.antt"), "pub mod Check\n");
  fs.writeFileSync(path.join(m2, "src", "Check.antt"), consumerSrc);

  // Simulate @zeroae/antt's Option 2 `linkPackages()` discovery from `package.json#antt`
  const discoveredPkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
  const libs = (discoveredPkg.antt && discoveredPkg.antt.libraries) || {};
  fs.mkdirSync(path.join(m2, ".antt", "pkg"), { recursive: true });
  fs.writeFileSync(path.join(m2, ".antt", ".gitignore"), "*\n");
  fs.symlinkSync(path.join(nmScope, "antt", "lib"), path.join(m2, ".antt", "lib"), "junction");
  for (const [libName, relPath] of Object.entries(libs)) {
    fs.symlinkSync(path.resolve(pkgDir, relPath), path.join(m2, ".antt", "pkg", libName), "junction");
  }

  fs.writeFileSync(
    path.join(m2, "antt-project.json"),
    JSON.stringify(
      {
        name: "consumer_m2",
        mounts: {
          std: ".antt/lib",
          native: ".antt/lib/native",
          distributed: ".antt/pkg/distributed",
        },
        "native-extensions": ["nat"],
      },
      null,
      2,
    ) + "\n",
  );
  run("node", [anttBin, "check", "--no-cache", "src"], m2);

  console.log(
    "\n=== PASS: Mode 1, and Mode 2 with the .antt/pkg link made by this test, check from the packed tarball, unpacked read-only ===",
  );
} finally {
  if (fs.existsSync(pkgDir)) chmodRecursive(pkgDir, 0o755);
  fs.rmSync(tmp, { recursive: true, force: true });
}
