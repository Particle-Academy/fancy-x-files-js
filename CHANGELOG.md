# Changelog

Notable changes to `@particle-academy/fancy-x-files`.

**BREAKING** marks anything that can stop working on upgrade. This package is
pre-1.0, so breaking changes land in MINOR releases — read those entries before
upgrading.

> Entries below **1.0** were reconstructed from git history when this file was
> introduced, so they summarise commit subjects rather than consumer impact.
> Everything from the next release onward is written by hand, in the same commit
> as the change.

---

## [Unreleased]

## [0.3.1] - 2027-01-01

### Security

- Parsing an untrusted robots file could consume far more memory and time
  than its size suggested. Shared rules are now held once, with unchanged
  access decisions. **Consumer action:** upgrade if you read robots files
  supplied by others.


## [0.3.0] - 2026-12-21

### Changed

- **BREAKING: the longest robots rule is now measured in UTF-8 bytes**, as the PHP
  package does. Only a robots.txt with non-ASCII paths or user agents can get a
  different answer. **What to do:** nothing.
- `*` and `$` treat unusual line breaks in a path as the PHP package does. A real
  URL path has none. Nothing to do.
- Tests: `tests/fixtures/shared-cases.json` holds the matching, line-break and
  `protect()` cases that the PHP, Node and Python packages all run. Nothing to do.
- **CI: the lab-certificate gate verifies against the lab's rotated key list.**
  The lab's first signing key is retired: certificates it already issued still
  verify, and nothing new it signs ever can. Consumers do nothing.

- **Releases need a lab-run certificate.** `publish.yml` gains a read-only
  `lab-certificate` job that every publishing job needs: a tag is published only
  when the fancy-labs lab has certified that exact version and commit. Consumers
  do nothing; this changes how releases are cut, not what the package does.
- Rebranded the display name to Fancy Dev Kit (README and package description). Package names, the npm scope, URLs and the `fancy-ui` MCP id are unchanged.
- **Docs:** `AGENTS.md` added: the guide to using this package (install, its entries on the Fancy MCP catalog server, API essentials, traps), and it ships in the package. `CONTRIBUTING.md` added for the contributor notes, with `CLAUDE.md` as a symlink to it. The README points to the MCP server and to `AGENTS.md`. No code changed; nothing to do.
- CI: re-pin org third-party allowlist to 2614224

### Fixed

- **BREAKING: `SecurityTxt.expires()` throws a `RangeError` for something that is
  not a date**, as the PHP package does. Before, it wrote an `Expires:` line full
  of `NaN` and `validate()` accepted it. **What to do:** nothing if your date is
  valid; if this throws, your security.txt was already broken.
- **`CHANGELOG.md` is now in the published tarball.** `files` did not whitelist it, so npm never shipped it — and this package puts breaking changes in MINOR releases and tells you in the README to read the entry before taking one. The instruction existed for the author, who has the file, and not for the consumer, who is the only one being instructed. Nothing for you to do; the file simply arrives from this release on.

### Security

- **A crafted robots.txt could stall `RobotsPolicy`**, and with it the process.
  Rules are now matched without a regular expression, and the time is bounded by
  the length of the rule times the length of the path.
  **What to do:** upgrade if you evaluate robots.txt files from other sites.
- **A value can no longer add lines of its own to a generated file.** In
  robots.txt, security.txt, llms.txt, humans.txt and ai.txt, each run of line
  breaks inside a single-line value is now written as one space. Before, a value
  from a user or a CMS could add its own `Allow:`, `Policy:` or link line. The
  llms.txt `details` and the ai.txt `intro` stay multi-line, and sitemap.xml was
  already escaped.
  **What to do:** upgrade if any value comes from outside your code. If you put
  line breaks in a value on purpose, move that text into `details` or `intro`.
- **BREAKING: `protect()` now drops every `Allow` that re-opens the path**, not
  only the exact same text. After `protect("/admin")`, `Allow: /admin*`,
  `/admin/`, `/admin$` and `/*admin` are dropped too. A narrower rule such as
  `Allow: /admin/public` is still written, because that is a decision you made.
  **What to do:** nothing, unless you relied on one of those wider rules. Then use
  `disallow("/admin")` instead of `protect("/admin")`.
- **BREAKING: `protect()` now also covers crawlers that no group names.** Without
  a `User-agent: *` group, any such crawler could fetch a protected path, and
  `protect()` with no group at all protected nothing. When no group names `*`, one
  that holds only the protected paths is now written last. Nothing else is blocked
  or opened, and `validate()` no longer reports a missing group when `protect()`
  wrote one.
  **What to do:** upgrade if you call `protect()` without a `*` group. If you
  compare the generated file with a saved copy, update the copy.

- Patch the Vite development dependency tree for GHSA-p4f5-76q4-ffq7; dev-server only; the published package is unchanged.

- Update Vitest to 4.1.12 for security fixes; dev toolchain only, nothing to do.

- `source-map-js` is pinned forward to `^1.2.2` via `overrides`. Versions up to
  1.2.1 allow an event-loop denial of service through indexed source-map section
  offsets, and it arrives here transitively through the build toolchain.
  **Nothing for a consumer to do, and no runtime change**: an npm package does
  not ship a lockfile, so this governs builds OF this repo, not anything
  installed FROM it. Recorded rather than left silent because the override it
  sits beside — `shell-quote` `^1.9.0`, added for an earlier advisory — was
  carried with no note of why, and had drifted back inside the vulnerable range
  before anyone looked.
- **Dev toolchain only — no runtime change, nothing for consumers to do.** The
  lockfile now resolves `vite` 8.3.5 (was 8.2.2), whose bundled
  `launch-editor` fixes GHSA-587h-7wmj-h5pm (HIGH, `fs.existsSync()` check
  bypassable on Windows), GHSA-698v-4r3x-3vcv (`escapeCmdArgs()` omits `%`
  escaping on Windows) and GHSA-r825-w8mm-5pxw (editor CLI flag
  misinterpretation). `vite` is only reached through the test/dev toolchain
  and the published package does not ship our lockfile, so the exposure was
  this repo's own dev server.

## 0.2.0 — 2026-08-07

### Changed

- **BREAKING — Node 18 is no longer supported.** `engines.node` moves from `>=18` to `>=22`.

  **What you must do:** on Node 22 or newer, nothing. Note npm only *warns* on an `engines` mismatch while **pnpm fails the install**, so this surfaces differently depending on your package manager. Node 18 is end-of-life and 20 is maintenance-only.

### Why

These are the kit 0.5 platform floors, applied across every package at once so a consumer never has to resolve a mix. **No API changed, nothing was removed, nothing was renamed** — only what the package requires.

## 0.1.2 — 2026-06-27

### Fixed

- **robots:** strip robots.txt comments without a regex (ReDoS hardening)

## 0.1.1 — 2026-06-19

- Maintenance only (2 internal commits).

## 0.1.0 — 2026-06-17

### Added

- fancy-x-files Node/TS port (@particle-academy/fancy-x-files v0.1.0)
