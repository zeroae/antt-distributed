# npm Packaging Specification (`1 + 2` with `.antt/pkg/<name>`)

This document specifies how third-party AnTT libraries (such as `@zeroae/antt-distributed` or `@zeroae/antt-aws`) are packaged for npm so they work both:

1. **Today (Option 1 — zero launcher changes):** directly mounted out of `node_modules/` with zero writes inside `node_modules/` (safe on npm, yarn, bun, pnpm, and Nix).
2. **With launcher discovery (Option 2 — `.antt/pkg/<name>`, proposed):** automatically discovered by `@zeroae/antt`'s launcher (`bin/antt.js`) and symlinked into each project's gitignored `.antt/pkg/<name>`, giving portable, conda-like mounts without mutating `node_modules/@zeroae/antt/lib/`. No released launcher does this yet: `@zeroae/antt@0.0.261222` links `.antt/lib` only, and a project that mounts `.antt/pkg/<name>` fails there with `cannot mount`. §3 is the extension that would make it work.

---

## 1. Library Package Format (`package.json` + `antt-project.json`)

An npm package publishing one or more AnTT libraries declares:

1. **`peerDependencies`** on `@zeroae/antt` (so npm, yarn, bun, and pnpm all place `@zeroae/antt` as a sibling of the library package).
2. **`"antt"` manifest block** in `package.json`:

```json
{
  "name": "@zeroae/antt-distributed",
  "version": "0.3.0",
  "peerDependencies": {
    "@zeroae/antt": ">=0.0.261222"
  },
  "files": ["antt-project.json", "src", "distributed-classical", "README.md", "LICENSE"],
  "antt": {
    "format": 1,
    "libraries": {
      "distributed": ".",
      "distributed_classical": "distributed-classical"
    }
  }
}
```

- `antt.format`: schema version (`1`).
- `antt.libraries`: map from public library name (`distributed`) to its folder relative to the npm package root (`.` for a library at the root, or a subfolder like `"distributed_classical": "distributed-classical"` here and `"dynamodb": "dynamodb"` in a bundle such as `@zeroae/antt-aws`). All libraries of a package have its one version.
- Each library folder contains `antt-project.json` and `src/`. Mounts for bundled libraries point to the sibling `@zeroae/antt` package. Both libraries in `@zeroae/antt-distributed` mount `std`, `native` and `reals`. The asynchronous auction uses `reals` for prices and benefits, and weighted matching uses it for edge weights.
  - `scripts/build-npm.mjs` stages packages in the `@zeroae` scope. For `distributed` it writes `../antt/lib`, `../antt/lib/native` and `../antt/lib/reals`. Each folder level below the package root adds one `../`, so `distributed_classical` mounts `reals` at `../../antt/lib/reals`.
  - For a library at the root of an unscoped package, the path to `std` is `../@zeroae/antt/lib`. For a package in another scope such as `@acme`, it is `../../@zeroae/antt/lib`. Append the library name for other bundled libraries such as `native`, `reals` or `solver`.
  - A library that builds on another library of the same package mounts it by its place in the package. `distributed_classical` mounts `"distributed": ".."`. This path is the same in git and in the published package, so the build does not change it.
  - A library that uses an axiom lists it under `"axioms"` in its project file. `distributed_classical` accepts `Prim.Axiom.lem`, and `distributed` has no such list. The list counts only when that library itself is checked: a consumer has to accept the axiom in its own project file (§2).
  - Because no mount inside the published package uses `.antt/lib`, `@zeroae/antt` **never writes into `node_modules/`**, preserving read-only pnpm/Nix stores.
  - Because AnTT identifies libraries by canonical filesystem path (`docs/packaging.md` §2.2), `../antt/lib` and a consumer's `.antt/lib -> node_modules/@zeroae/antt/lib` resolve to the exact same library with no duplicate-name conflict.

### Staging from a standalone git repo

In git, each `antt-project.json` keeps `.antt/lib` mounts so fresh clones check with `npx -y @zeroae/antt check src` and zero `npm install`. Running `npm run build:npm` (`scripts/build-npm.mjs`) stages the publishable package into `dist/npm/`. It copies each library that `antt.libraries` names, and rewrites the library's `.antt/lib*` mounts to `../antt/lib*`, with one more `../` for a library in a subfolder. Every other mount stays as it is.

---

## 2. Consumer Layouts

### Mode 1 — Direct `node_modules` mount (works today with `@zeroae/antt@0.0.261222`)

```sh
npm install --save-dev @zeroae/antt @zeroae/antt-distributed
```

```json
{
  "name": "my_protocol",
  "mounts": {
    "std": "node_modules/@zeroae/antt/lib",
    "native": "node_modules/@zeroae/antt/lib/native",
    "distributed": "node_modules/@zeroae/antt-distributed"
  },
  "native-extensions": ["nat"]
}
```

### Mode 2 — Portable `.antt/pkg/<name>` mount (proposed: needs the launcher discovery of §3)

```json
{
  "name": "my_protocol",
  "mounts": {
    "std": ".antt/lib",
    "native": ".antt/lib/native",
    "distributed": ".antt/pkg/distributed"
  },
  "native-extensions": ["nat"]
}
```

With the extension of §3, the launcher would make the `.antt/pkg/<name>` links, atomically and gitignored, in `linkProject()`: the step that links a project's `.antt/lib` before each command the launcher passes to the checker (`antt check`, `antt lsp`, …) and inside `antt mcp`. `antt init` does not go through that step. Until then `npm run test:npm` checks this mode with links the test makes itself.

### The classical library

`distributed_classical` is mounted in the same two ways, beside `distributed`. The project that uses one of its theorems also accepts excluded middle, under `"axioms"`:

```json
{
  "name": "my_protocol",
  "mounts": {
    "std": "node_modules/@zeroae/antt/lib",
    "native": "node_modules/@zeroae/antt/lib/native",
    "distributed": "node_modules/@zeroae/antt-distributed",
    "distributed_classical": "node_modules/@zeroae/antt-distributed/distributed-classical"
  },
  "native-extensions": ["nat"],
  "axioms": ["Prim.Axiom.lem"]
}
```

In Mode 2 its mount is `".antt/pkg/distributed_classical"`. Without the line `"axioms"`, AnTT refuses the project with `AxiomNotAccepted`. A project that uses only `distributed` needs no such line.

`npm run test:npm` looks for every module of both libraries in the packed tarball. In both modes it then checks a project that uses the main library alone, with no axiom in its project file, and a project that uses a classical theorem. The second must be accepted with the axiom in its project file, and refused without it for that reason alone.

---

## 3. Reference Extension for `@zeroae/antt` (`bin/antt.js`)

Add `.antt/pkg/<name>` discovery beside `makeLink()` / `linkProject()` in `zeroae/antt`'s `bin/antt.js`:

```js
const PKG_PREFIX = ".antt/pkg/";

// Discover npm packages exposing `package.json#antt.libraries` by walking node_modules upward
// from `projectDir` (nearest wins).
function discoverPackages(projectDir) {
  const found = new Map(); // libName -> absolute target dir
  const scanNodeModules = (nmDir) => {
    let entries;
    try {
      entries = fs.readdirSync(nmDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
      if (entry.name.startsWith(".")) continue;
      if (entry.name.startsWith("@")) {
        scanNodeModules(path.join(nmDir, entry.name));
        continue;
      }
      const pkgRoot = path.join(nmDir, entry.name);
      let pkg;
      try {
        pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8"));
      } catch {
        continue;
      }
      const libs = pkg && pkg.antt && pkg.antt.libraries;
      if (!libs || typeof libs !== "object") continue;
      for (const [name, rel] of Object.entries(libs)) {
        if (typeof rel === "string" && !found.has(name)) {
          found.set(name, path.resolve(pkgRoot, rel));
        }
      }
    }
  };

  for (let dir = projectDir; ; dir = path.dirname(dir)) {
    scanNodeModules(path.join(dir, "node_modules"));
    if (dir === path.dirname(dir)) break;
  }
  return found;
}

function makePkgLink(projectDir, name, target) {
  const folder = path.join(projectDir, ".antt", "pkg");
  const link = path.join(folder, name);
  try {
    fs.mkdirSync(folder, { recursive: true });
    const ignore = path.join(projectDir, ".antt", ".gitignore");
    if (!fs.existsSync(ignore)) fs.writeFileSync(ignore, "*\n");
    const there = fs.lstatSync(link, { throwIfNoEntry: false });
    if (there && !there.isSymbolicLink()) return;
    if (there && fs.readlinkSync(link) === target) return;
    const aside = `${link}.${process.pid}`;
    fs.symlinkSync(target, aside, "junction");
    fs.renameSync(aside, link);
  } catch (error) {
    process.stderr.write(`antt: could not link package ${name} at ${link}: ${error.message}\n`);
  }
}
```

Then inside `linkProject(dir, seen)`:
1. If any mount starts with `".antt/pkg/"`, call `discoverPackages(dir)` and `makePkgLink(dir, name, target)` for each referenced `<name>`.
2. Keep recursing into non-`.antt/lib` mounts (skipping any whose `mounts` contain no `.antt/*` paths, which is already true for read-only `node_modules` packages using `../antt/lib`).
3. In `antt init`, if discovered packages exist, optionally print a one-line hint listing available `.antt/pkg/<name>` libraries (or support `antt init --with distributed`).
