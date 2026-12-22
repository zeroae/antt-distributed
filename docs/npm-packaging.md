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
  "version": "0.2.0",
  "peerDependencies": {
    "@zeroae/antt": ">=0.0.261222"
  },
  "files": ["antt-project.json", "src", "README.md", "LICENSE"],
  "antt": {
    "format": 1,
    "libraries": {
      "distributed": "."
    }
  }
}
```

- `antt.format`: schema version (`1`).
- `antt.libraries`: map from public library name (`distributed`) to its folder relative to the npm package root (`.` for single-library packages, or subfolders like `"dynamodb": "dynamodb"` for multi-library bundles such as `@zeroae/antt-aws`).
- Each library folder contains a valid `antt-project.json` and `src/` whose `std` / `native` / `solver` mounts point at the sibling `@zeroae/antt` package. The path is relative to the library folder: `../antt/lib`, `../antt/lib/native`, `../antt/lib/solver` for a library at the root of an `@zeroae/…` package; `../@zeroae/antt/lib` for one at the root of an unscoped package; `../../@zeroae/antt/lib` for one at the root of a package in another scope (`@acme/…`); and one more `../` for each folder level a library sits below its package root (`../../antt/lib` for `"dynamodb": "dynamodb"` in `@zeroae/antt-aws`). `scripts/build-npm.mjs` writes the first form only.
  - Because no mount inside the published package uses `.antt/lib`, `@zeroae/antt` **never writes into `node_modules/`**, preserving read-only pnpm/Nix stores.
  - Because AnTT identifies libraries by canonical filesystem path (`docs/packaging.md` §2.2), `../antt/lib` and a consumer's `.antt/lib -> node_modules/@zeroae/antt/lib` resolve to the exact same library with no duplicate-name conflict.

### Staging from a standalone git repo

In git, `antt-project.json` keeps `.antt/lib` mounts so fresh clones check with `npx -y @zeroae/antt check src` and zero `npm install`. Running `npm run build:npm` (`scripts/build-npm.mjs`) stages the publishable package into `dist/npm/`, rewriting `.antt/lib*` mounts to `../antt/lib*`.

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

With the extension of §3, the launcher would make the `.antt/pkg/<name>` links, atomically and gitignored, in `linkProject()`: the step that links a project's `.antt/lib` before each command the launcher passes to the checker (`antt check`, `antt lsp`, …) and inside `antt mcp`. `antt init` does not go through that step. Until then `npm run test:npm` checks this mode with a link the test makes itself.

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
