#!/usr/bin/env node
// End-to-end verification of the Option 1 + Option 2 (`.antt/pkg/<name>`) npm distribution format.
//
// Stages dist/npm/, packs it with `npm pack`, unpacks that tarball (the files `npm publish` would
// upload, not the staging folder) into an isolated scratch consumer beside `@zeroae/antt`, makes
// `node_modules/@zeroae/antt-distributed` READ-ONLY (simulating pnpm), and checks consumer projects
// in both modes with `--no-cache` and zero writes into node_modules:
//   Mode 1 (works today): "distributed": "node_modules/@zeroae/antt-distributed"
//   Mode 2 (proposed, docs/npm-packaging.md §3): "distributed": ".antt/pkg/distributed", with
//     the link made by this test from `package.json#antt`.
// In each mode there are two projects. One uses the main library alone and accepts no axiom. The other
// uses a theorem of the classical library: the checker has to accept it when its project file accepts
// excluded middle, and to refuse it for that axiom alone when it does not.

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist", "npm");

// The libraries of the package, and the folder of each. The list stands here and is not read from
// package.json, so a library that the manifest or the build leaves out fails the test.
const LIBRARIES = { distributed: ".", distributed_classical: "distributed-classical" };

// The one axiom of the classical library: excluded middle.
const AXIOM = "Prim.Axiom.lem";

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

// Writes a consumer project with the one module `Check` into the new folder `dir`.
function writeConsumer(dir, name, source, mounts) {
  fs.mkdirSync(path.join(dir, "src"), { recursive: true });
  fs.writeFileSync(path.join(dir, "src", "Lib.antt"), "pub mod Check\n");
  fs.writeFileSync(path.join(dir, "src", "Check.antt"), source);
  writeProject(dir, name, mounts);
}

// Writes the project file of a consumer. With no `axioms`, the file has no such key.
function writeProject(dir, name, mounts, axioms) {
  const project = { name, mounts, "native-extensions": ["nat"], axioms };
  fs.writeFileSync(path.join(dir, "antt-project.json"), JSON.stringify(project, null, 2) + "\n");
}

// Resolve installed @zeroae/antt home so tests run offline with zero extra downloads.
const anttHome = execFileSync("npx", ["-y", "@zeroae/antt", "home"], {
  cwd: ROOT,
  encoding: "utf8",
}).trim();
const anttBin = path.join(anttHome, "bin", "antt.js");
const checkArgs = [anttBin, "check", "--no-cache", "src"];

// Checks the consumer in `dir`, which the checker has to accept.
function checkAccepted(dir) {
  run("node", checkArgs, dir);
}

// Checks the consumer in `dir`, which the checker has to refuse because its project file does not
// accept `AXIOM`, and for nothing else: the exit status is 1, the one error is `AxiomNotAccepted` for that
// axiom, and every declaration is admitted. After any other failure (a mount, an import, a proof,
// another axiom) the project is broken, not refused.
function checkAxiomRefused(dir) {
  const { status, error, stdout, stderr } = spawnSync("node", checkArgs, { cwd: dir, encoding: "utf8" });
  if (error) throw error;
  const out = stdout + stderr;
  process.stdout.write(out);
  // The checker's errors: `<file>: <Kind>: …` or `<file>:<line>:<col>: <Kind>: …`. Notes, warnings and
  // the summary lines have no capitalized kind.
  const errors = out.split("\n").filter((line) => /^\S.*?: [A-Z][A-Za-z]+: /.test(line));
  const refused =
    status === 1 &&
    errors.length === 1 &&
    errors[0].includes(`: AxiomNotAccepted: this check does not accept the axiom \`${AXIOM}\``) &&
    / declaration\(s\) admitted, 0 not, in /.test(out);
  if (!refused) {
    throw new Error(
      `${dir} does not accept ${AXIOM}, so the checker has to refuse it for that alone (exit status 1); ` +
        `it exited ${status} with the output above`,
    );
  }
}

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
  // The consumers below reach only the modules they import, so hold the unpacked package to every
  // module of each library, byte for byte. Other files there (an editor's or the system's) are not the
  // library.
  const listFiles = (dir, base = dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? listFiles(full, base) : [path.relative(base, full)];
    });
  for (const [library, folder] of Object.entries(LIBRARIES)) {
    const src = path.join(folder, "src");
    const modules = listFiles(path.join(ROOT, src)).filter((rel) => rel.endsWith(".antt"));
    if (modules.length === 0) throw new Error(`no module of ${library} found under ${src}/`);
    for (const rel of modules.map((name) => path.join(src, name))) {
      const packed = path.join(pkgDir, rel);
      const same =
        fs.existsSync(packed) && fs.readFileSync(packed).equals(fs.readFileSync(path.join(ROOT, rel)));
      if (!same) {
        throw new Error(`the packed tarball lacks ${rel} of ${library}, or holds another text for it`);
      }
    }
  }
  chmodRecursive(pkgDir, 0o555);

  // Uses the main library alone.
  const mainSrc = `from Prim.Native.Nat use ℕ
from distributed.Consistency.Linearizability use History, Linearizable, any_process, inv, res
from distributed.Network.Channel use InList
from distributed.Theorems use linearizable_read_returns_initial_or_written
from distributed.Impossibility.Cap use RegOp, RegResp, SingleObj, atomic_reg_spec, one_object, read_val, reg_write
from std.Logic use ◌⊎◌
from std.Path use ◌≡◌

pub no_invented_value : {H : History SingleObj (RegOp ℕ) (RegResp ℕ)}
    → Linearizable one_object (λ _. any_process (atomic_reg_spec 0)) H
    → {p : ℕ} {x : SingleObj} {v : ℕ} → InList (res p x (read_val v)) H
    → (v ≡ 0) ⊎ ((q : ℕ) × InList (inv q x (reg_write v)) H)
no_invented_value = linearizable_read_returns_initial_or_written
`;

  // Uses a theorem of the classical library.
  const classicalSrc = `from Prim.Native.Nat use suc, ℕ
from distributed.Transition.LTS use LTS
from distributed.Transition.Temporal use Fragment, Same, StrongFair, WeakFair
from distributed.Transition.Unpaused use Unpaused
from distributed_classical.Theorems use unpaused_run
from std.Option use some
from std.Path use ◌≡◌

pub without_pauses : {M : LTS {0, 0}} (r : Fragment M)
    → (u : Fragment M) × Unpaused u.act
      × (u.state 0 ≡ r.state 0)
      × Same r.act u.act
      × ((K : M.State → M.Action → M.State → Type 0)
          → (WeakFair r K → WeakFair u K) × (StrongFair r K → StrongFair u K))
      × ((J : M.State → M.Action → M.State → Type 0)
          → ((n : ℕ) (a : M.Action) → r.act n ≡ some a → J (r.state n) a (r.state (suc n)))
          → (n : ℕ) (a : M.Action) → u.act n ≡ some a
          → J (u.state n) a (u.state (suc n)))
without_pauses = unpaused_run
`;

  // Checks the two consumers of a mode, in the folders `<mode>-main` and `<mode>-classical`.
  // `mounts` has a mount for each library, and `prepare` makes in a folder what the mounts need.
  const checkMode = (mode, title, mounts, prepare) => {
    const { distributed_classical, ...mainMounts } = mounts;
    const project = (library) => {
      const dir = path.join(tmp, `${mode}-${library}`);
      fs.mkdirSync(dir);
      prepare(dir);
      return dir;
    };

    console.log(`\n=== ${title}: a project that uses the main library alone, with no axiom ===`);
    const main = project("main");
    writeConsumer(main, `consumer_${mode}`, mainSrc, mainMounts);
    checkAccepted(main);

    // One folder for both checks, so that they differ in the project file's axioms alone.
    const classical = project("classical");
    const name = `consumer_${mode}_classical`;
    writeConsumer(classical, name, classicalSrc, mounts);
    console.log(`\n=== ${title}: a project that uses a classical theorem, without ${AXIOM} (refused) ===`);
    checkAxiomRefused(classical);
    console.log(`\n=== ${title}: the same project, with ${AXIOM} (accepted) ===`);
    writeProject(classical, name, mounts, [AXIOM]);
    checkAccepted(classical);
  };

  // ---- Mode 1: Direct node_modules mount (Option 1 — works today with unmodified @zeroae/antt) ----
  checkMode(
    "m1",
    "Mode 1, direct node_modules mount (read-only package)",
    {
      std: "../node_modules/@zeroae/antt/lib",
      native: "../node_modules/@zeroae/antt/lib/native",
      distributed: "../node_modules/@zeroae/antt-distributed",
      distributed_classical: "../node_modules/@zeroae/antt-distributed/distributed-classical",
    },
    () => {},
  );

  // ---- Mode 2: `.antt/pkg/<name>` discovery (Option 2 — proposed, link made by this test) ----
  checkMode(
    "m2",
    "Mode 2, .antt/pkg/<name> mount, link made by this test (read-only package)",
    {
      std: ".antt/lib",
      native: ".antt/lib/native",
      distributed: ".antt/pkg/distributed",
      distributed_classical: ".antt/pkg/distributed_classical",
    },
    // Simulate @zeroae/antt's Option 2 `linkPackages()` discovery from `package.json#antt`
    (dir) => {
      const discoveredPkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
      const libs = (discoveredPkg.antt && discoveredPkg.antt.libraries) || {};
      fs.mkdirSync(path.join(dir, ".antt", "pkg"), { recursive: true });
      fs.writeFileSync(path.join(dir, ".antt", ".gitignore"), "*\n");
      fs.symlinkSync(path.join(nmScope, "antt", "lib"), path.join(dir, ".antt", "lib"), "junction");
      for (const [libName, relPath] of Object.entries(libs)) {
        fs.symlinkSync(path.resolve(pkgDir, relPath), path.join(dir, ".antt", "pkg", libName), "junction");
      }
    },
  );

  console.log(
    "\n=== PASS: from the packed tarball, unpacked read-only, Mode 1, and Mode 2 with the .antt/pkg links made by this test, " +
      `accept both consumers, and refuse the classical one without ${AXIOM} ===`,
  );
} finally {
  if (fs.existsSync(pkgDir)) chmodRecursive(pkgDir, 0o755);
  fs.rmSync(tmp, { recursive: true, force: true });
}
