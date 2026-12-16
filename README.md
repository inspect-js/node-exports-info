# node-exports-info <sup>[![Version Badge][npm-version-svg]][package-url]</sup>

[![github actions][actions-image]][actions-url]
[![coverage][codecov-image]][codecov-url]
[![License][license-image]][license-url]
[![Downloads][downloads-image]][downloads-url]

[![npm badge][npm-badge-png]][package-url]

Info about node `exports` field support: version ranges, categories, etc.

## Categories
Every category is homogeneous: each [flag](#flags) has the same value for every version in it.

 - `pre-exports`: versions before node supported `exports` in any way (`< 12.17`)
 - `broken`: versions that have a broken `exports` implementation. These only support the string form, and array fallbacks. (`13.0 - 13.1`)
 - `experimental`: versions where `exports` support was experimental. These only support the “default” condition in the object form. (`13.2 - 13.6`)
 - `conditions-main-fallback`: the first versions where `exports` support was unflagged; when `exports` has no `"."` entry, the package’s main falls back to `main` / `index` (`13.7 - 13.9`)
 - `conditions`: `conditions-main-fallback`, without the main fallback (`13.10 - 13.12`)
 - `broken-dir-slash-conditions-dot-segments`: `conditions`, but `require` resolves an `exports` target only to that exact file (`13.13 || 14.0`)
 - `broken-dir-slash-conditions-dot-segments+null-fallthrough`: `broken-dir-slash-conditions-dot-segments`, and a `null` condition value falls through to the next condition (`12.17 - 12.18 || ^13.14 || 14.1 - 14.5`)
 - `broken-dir-slash-conditions-dot-segments+require-null-fallthrough`: `broken-dir-slash-conditions-dot-segments`, and a `null` condition value falls through to the next condition under `require` only (`14.6 - 14.8`)
 - `broken-dir-slash-conditions`: directory exports (ending in `/`) can not resolve the directory itself, and `.` / `..` segments are rejected in targets (`12.19 || 14.9 - 14.12`)
 - `patterns`: support for “patterns” was added in these versions, and directory exports (ending in `/`) can not resolve the directory itself (`^12.20 || 14.13 - 14.18 || 15.x || 16.0 - 16.8`)
 - `pattern-trailers-no-node-addons`: support for “pattern trailers” was added here, but the `node-addons` condition arrived one minor later (`16.9`)
 - `pattern-trailers`: `pattern-trailers-no-node-addons`, plus the `node-addons` condition (`^14.19 || 16.10 - 16.13`)
 - `pattern-trailers+json-imports`: `pattern-trailers`, and JSON can be `import`ed; segments are validated strictly (`^16.14`)
 - `pattern-trailers-no-dir-slash`: support for directory exports (ending in `/`) was removed for these versions (`17.0`)
 - `pattern-trailers-no-dir-slash+json-imports`: `pattern-trailers-no-dir-slash`, and JSON can be `import`ed; segments are validated strictly (`17.1 - 19 || 20 - 20.18 || 21.0 - 21.4`)
 - `pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports`: `pattern-trailers-no-dir-slash+json-imports`, and an `exports` field that is not a string, array, or object is ignored (`^21.5 || 22 - 22.11`)
 - `require-esm-no-ignore-invalid-exports`: ESM files can be `require`d, and the `module-sync` condition is supported, but an `exports` field that is not a string, array, or object is not ignored (`^20.19`)
 - `require-esm`: ESM files can be `require`d, and an `exports` field that is not a string, array, or object is ignored (`23 - 23.5 || 22.12 - 22.17`)
 - `strips-types`: these versions also automatically strip types from typescript files, for both `require` and `import` (`>= 23.6 || ^22.18`)

## Flags
`getCategoryFlags` (and the `flags` property of `getCategoryInfo`) returns an object of booleans. Some flags only describe one module system; their value says nothing about the other.

 - `patterns`: `*` subpath patterns are supported
 - `patternTrailers`: a suffix after the `*` in a pattern is supported. In these versions, a subpath containing `*` or ending in `/` also skips the exact-key lookup, and the most specific matching key wins (`patternKeyCompare`); so under `require`, a subpath that exactly names a directory key (e.g. `pkg/dir/` for `"./dir/": "./lib/"`) gets directory `main` / `index` lookup
 - `dirSlash`: directory exports (keys and targets ending in `/`, e.g. `"./dir/": "./lib/"`) are supported. Under `require`, a file resolved through one gets extension and directory `main` / `index` lookup
 - `mainFallback`: when `exports` has no `"."` entry (or is neither a string, an array, nor an object), the package’s main falls back to `main` / `index` instead of being an error
 - `dotSegmentTargets`: targets, and subpaths matched by a directory export, are resolved as URLs and only need to stay inside the package (the target) or the target directory (the subpath); so `.` / `..` segments (including percent-encoded and backslash-separated ones) are allowed if they do, e.g. `"./x": "./src/../src/x.js"`. A target containing a lowercase `node_modules` segment is still invalid. When `false`, `.`, `..`, and `node_modules` segments are invalid (`ERR_INVALID_PACKAGE_TARGET` in a target, `ERR_INVALID_MODULE_SPECIFIER` in a subpath), but percent-encoded dot segments are URL-normalized afterwards unless `strictSegments` is `true`, which can escape the target directory or the package
 - `strictSegments`: percent-encoded dot segments (e.g. `%2e`, `%2E`, `.%2e`, `%2e%2e`) and case-insensitive `node_modules` segments (e.g. `NODE_MODULES`) are invalid in targets (`ERR_INVALID_PACKAGE_TARGET`) and in the part of a specifier matched by a pattern or directory export (`ERR_INVALID_MODULE_SPECIFIER`). When `false`, percent-encoded dots are URL-normalized as dot segments, and non-lowercase `node_modules` is treated as an ordinary directory name
 - `legacyTargetLookup`: under `require`, an `exports` target gets the full CommonJS lookup (extensions, directory `main`, `index`), and when nothing is found, lookup falls through to the next `node_modules` directory. When `false`, a target resolves only to that exact file, except through a directory export (see `dirSlash`)
 - `selfReference`: a package can reference itself by its own name, through its `exports`. Without a CLI flag, `require` supports this from 13.7, and `import` from 13.6; before that, it needs a flag, so the `experimental` category (`13.2 - 13.6`) does not have it
 - `selfReferenceFallthrough`: under `require`, a self-reference whose target file does not exist falls through to `node_modules` lookup, instead of being an error
 - `requireNullFallthrough`: under `require`, a `null` value for a matched condition (e.g. `{ "node": null, "default": "./x.js" }`) does not block resolution; the next matching condition is tried. When `false`, it is an error
 - `importNullFallthrough`: the same as `requireNullFallthrough`, under `import`
 - `ignoreInvalidExports`: an `exports` field that is not a string, an array, or an object (e.g. a number or a boolean) is ignored, as if it were absent. When `false`, it exports nothing (`ERR_PACKAGE_PATH_NOT_EXPORTED`), unless `mainFallback` applies

## Ranges
A consumer that supports a range of node versions (e.g. its `engines.node`) needs the behavior guaranteed across *every* version in that range. That is not necessarily the behavior of any one category, nor of the oldest or newest: for example, `>= 14` includes `14.0 - 14.8`, which allows `.` / `..` target segments, and `^16.14 || >= 17.1`, which reject percent-encoded dot segments.

`getFlagsForRange` combines the flags of every category that overlaps the range, according to each flag’s polarity:
 - a **feature** flag (`true` is the permissive behavior: something is supported or allowed) is `true` only if it is `true` in every overlapping category, ie, it can be relied on everywhere in the range
 - a **restriction** flag (`true` is the strict behavior: something is rejected) is `true` if it is `true` in any overlapping category, ie, it must be respected somewhere in the range

| flag | polarity | `true` means |
| --- | --- | --- |
| `patterns` | feature | `*` patterns work |
| `patternTrailers` | feature | pattern trailers work |
| `dirSlash` | feature | directory exports work |
| `mainFallback` | feature | a missing `"."` falls back to `main` / `index` |
| `dotSegmentTargets` | feature | `.` / `..` segments that stay inside the package are allowed |
| `legacyTargetLookup` | feature | `require` gives targets extension / directory lookup |
| `selfReference` | feature | self-reference is supported |
| `selfReferenceFallthrough` | feature | a missing self-reference file falls through under `require` |
| `requireNullFallthrough` | feature | a `null` condition value falls through under `require` |
| `importNullFallthrough` | feature | a `null` condition value falls through under `import` |
| `ignoreInvalidExports` | feature | a number / boolean `exports` is ignored |
| `strictSegments` | restriction | percent-encoded dot segments and case-insensitive `node_modules` segments are rejected |

For example, `getFlagsForRange('>= 14')` has `dotSegmentTargets: false` and `strictSegments: true`, and `getFlagsForRange('^16')` has `dirSlash: true` and `strictSegments: true`, but `patternTrailers: false`.

`getConditionsForRange` returns the conditions supported in every overlapping category (narrowed by `moduleSystem`, if given), in the same order as `getConditionsForCategory`. If the range includes any version that does not support conditions at all (`pre-exports` or `broken`), it returns `null`, since no conditions are honored there; narrow the range first to get the conditions that apply wherever they are supported.

## Entry points
 - `node-exports-info/getCategoriesForRange`: takes a node semver version range; returns an array of categories that overlap it
 - `node-exports-info/getCategory`: takes an optional node semver version (defaults to the current node version); returns the latest category that matches it
 - `node-exports-info/getCategoryFlags`: takes a category; returns an object with boolean flags `{ patterns, patternTrailers, dirSlash, mainFallback, dotSegmentTargets, strictSegments, legacyTargetLookup, selfReference, selfReferenceFallthrough, requireNullFallthrough, importNullFallthrough, ignoreInvalidExports }` describing that category’s `exports` behavior (see [Flags](#flags))
 - `node-exports-info/getCategoryInfo`: takes a category and an optional `moduleSystem` (`'require'` or `'import'`); returns an object with `conditions` (array or null) and `flags` (from `getCategoryFlags`)
 - `node-exports-info/getConditionsForCategory`: takes a category and an optional `moduleSystem` (`'require'` or `'import'`); returns an array of `exports` "conditions" that is supported, or `null` if `exports` itself is not supported
 - `node-exports-info/getFlagsForRange`: takes a node semver version range; returns the same shape as `getCategoryFlags`, with each flag guaranteed across every version in the range (see [Ranges](#ranges)). Throws for an invalid range, or one that matches no category
 - `node-exports-info/getConditionsForRange`: takes a node semver version range and an optional `moduleSystem`; returns the array of conditions supported in every version in the range, or `null` if any version in it does not support conditions (see [Ranges](#ranges))
 - `node-exports-info/getInfoForRange`: takes a node semver version range and an optional `moduleSystem`; returns an object with `conditions` and `flags`, like `getCategoryInfo` does for a category
 - `node-exports-info/getRange`: takes a category; returns the node semver version range that matches it
 - `node-exports-info/getRangePairs`: returns an array of entries - each a tuple of “semver range” and “category”
 - `node-exports-info/isCategory`: takes a category; returns true if it’s a known category

## Related packages
 - [`node-imports-info`](https://www.npmjs.com/package/node-imports-info): the same, for the `imports` field
 - [`has-package-exports`](https://www.npmjs.com/package/has-package-exports): feature-detect your node version’s `exports` support

## Tests
Simply clone the repo, `npm install`, and run `npm test`

[package-url]: https://npmjs.org/package/node-exports-info
[npm-version-svg]: https://versionbadg.es/inspect-js/node-exports-info.svg
[deps-svg]: https://david-dm.org/inspect-js/node-exports-info.svg
[deps-url]: https://david-dm.org/inspect-js/node-exports-info
[dev-deps-svg]: https://david-dm.org/inspect-js/node-exports-info/dev-status.svg
[dev-deps-url]: https://david-dm.org/inspect-js/node-exports-info#info=devDependencies
[npm-badge-png]: https://nodei.co/npm/node-exports-info.png?downloads=true&stars=true
[license-image]: https://img.shields.io/npm/l/node-exports-info.svg
[license-url]: LICENSE
[downloads-image]: https://img.shields.io/npm/dm/node-exports-info.svg
[downloads-url]: https://npm-stat.com/charts.html?package=node-exports-info
[codecov-image]: https://codecov.io/gh/inspect-js/node-exports-info/branch/main/graphs/badge.svg
[codecov-url]: https://app.codecov.io/gh/inspect-js/node-exports-info/
[actions-image]: https://img.shields.io/github/check-runs/inspect-js/node-exports-info/main
[actions-url]: https://github.com/inspect-js/node-exports-info/actions
