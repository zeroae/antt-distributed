#!/usr/bin/env node
// End-to-end verification of the Option 1 + Option 2 (`.antt/pkg/<name>`) npm distribution format.
//
// Stages dist/npm/, verifies `npm pack --dry-run`, installs it into an isolated scratch consumer
// beside `@zeroae/antt`, makes `node_modules/@zeroae/antt-distributed` READ-ONLY (simulating pnpm),
// and proves BOTH consumer modes check cleanly with `--no-cache` and zero writes into node_modules:
//   Mode 1 (works today): "distributed": "node_modules/@zeroae/antt-distributed"
//   Mode 2 (`.antt/pkg`): "distributed": ".antt/pkg/distributed" (via `package.json#antt` discovery)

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

// 2. Verify `npm pack --dry-run` tarball contents
console.log("\n=== npm pack --dry-run ===");
run("npm", ["pack", "--dry-run"], DIST);

// 3. Create isolated test consumer
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "antt-distributed-npm-test-"));
const nmScope = path.join(tmp, "node_modules", "@zeroae");
const pkgDir = path.join(nmScope, "antt-distributed");

try {
  fs.mkdirSync(nmScope, { recursive: true });
  // Symlink @zeroae/antt into node_modules/@zeroae/antt (matches npm/pnpm peerDependency layout)
  fs.symlinkSync(anttHome, path.join(nmScope, "antt"), "junction");
  // Copy staged package into node_modules/@zeroae/antt-distributed and make it READ-ONLY!
  fs.cpSync(DIST, pkgDir, { recursive: true });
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

  // ---- Mode 2: `.antt/pkg/<name>` discovery (Option 2 — conda-like portable mounts) ----
  console.log("\n=== Mode 2: .antt/pkg/<name> launcher discovery (read-only package) ===");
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

  console.log("\n=== PASS: Both Option 1 and Option 2 (.antt/pkg) passed with read-only node_modules ===");
} finally {
  if (fs.existsSync(pkgDir)) chmodRecursive(pkgDir, 0o755);
  fs.rmSync(tmp, { recursive: true, force: true });
}
