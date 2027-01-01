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

## [0.1.3] - 2027-01-01

### Security

- Security patch for the supported kit 0.4 line: robots rule blocks are stored
  once instead of being copied for each agent name. This prevents a small input
  from multiplying parsing memory. Access decisions and public APIs are unchanged.
  **Consumer action:** upgrade within this line if your app reads robots text
  from other sites. No configuration change is needed.


## 0.1.2 — 2026-06-27

### Fixed

- **robots:** strip robots.txt comments without a regex (ReDoS hardening)

## 0.1.1 — 2026-06-19

- Maintenance only (2 internal commits).

## 0.1.0 — 2026-06-17

### Added

- fancy-x-files Node/TS port (@particle-academy/fancy-x-files v0.1.0)
