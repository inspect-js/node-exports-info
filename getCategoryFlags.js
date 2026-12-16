'use strict';

var makeGetCategoryFlags = require('node-package-field-info/makeGetCategoryFlags');

var isCategory = require('./isCategory');

/** @import { Category } from './types' */

// Categories that support patterns (wildcard *)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var patternsCategories = {
	__proto__: null,
	patterns: true,
	'pattern-trailers': true,
	'pattern-trailers-no-node-addons': true,
	'pattern-trailers+json-imports': true,
	'pattern-trailers-no-dir-slash': true,
	'pattern-trailers-no-dir-slash+json-imports': true,
	'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports': true,
	'require-esm-no-ignore-invalid-exports': true,
	'require-esm': true,
	'strips-types': true
};

// Categories that support pattern trailers (suffix after *)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var patternTrailersCategories = {
	__proto__: null,
	'pattern-trailers': true,
	'pattern-trailers-no-node-addons': true,
	'pattern-trailers+json-imports': true,
	'pattern-trailers-no-dir-slash': true,
	'pattern-trailers-no-dir-slash+json-imports': true,
	'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports': true,
	'require-esm-no-ignore-invalid-exports': true,
	'require-esm': true,
	'strips-types': true
};

// Categories that support directory slash exports (ending with /); removed in 17.0
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var dirSlashCategories = {
	__proto__: null,
	broken: true,
	experimental: true,
	'conditions-main-fallback': true,
	conditions: true,
	'broken-dir-slash-conditions-dot-segments': true,
	'broken-dir-slash-conditions-dot-segments+null-fallthrough': true,
	'broken-dir-slash-conditions-dot-segments+require-null-fallthrough': true,
	'broken-dir-slash-conditions': true,
	patterns: true,
	'pattern-trailers': true,
	'pattern-trailers-no-node-addons': true,
	'pattern-trailers+json-imports': true
};

// Categories where the package's main falls back to `main`/`index` when `exports` has no `"."` entry (removed in 13.10)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var mainFallbackCategories = {
	__proto__: null,
	experimental: true,
	'conditions-main-fallback': true
};

// Categories that resolved targets and folder subpaths by URL containment, allowing `.`/`..` segments that stay inside the package
// (rejected in 12.19 and 14.9)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var dotSegmentTargetsCategories = {
	__proto__: null,
	broken: true,
	experimental: true,
	'conditions-main-fallback': true,
	conditions: true,
	'broken-dir-slash-conditions-dot-segments': true,
	'broken-dir-slash-conditions-dot-segments+null-fallthrough': true,
	'broken-dir-slash-conditions-dot-segments+require-null-fallthrough': true
};

// Categories that reject percent-encoded dot segments (eg `%2e`) and case-insensitive `node_modules` segments,
// in targets and in subpaths matched by a pattern or folder key (added in 17.1, backported to 16.14)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var strictSegmentsCategories = {
	__proto__: null,
	'pattern-trailers+json-imports': true,
	'pattern-trailers-no-dir-slash+json-imports': true,
	'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports': true,
	'require-esm-no-ignore-invalid-exports': true,
	'require-esm': true,
	'strips-types': true
};

// Categories where `require` gives an `exports` target the full CommonJS lookup (extensions, directory `main`, `index`),
// and falls through to the next `node_modules` directory when nothing is found (removed in 13.13)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var legacyTargetLookupCategories = {
	__proto__: null,
	broken: true,
	experimental: true,
	'conditions-main-fallback': true,
	conditions: true
};

// Categories where a package can reference itself by name (unflagged in 13.7 for `require`, and in 13.6 for `import`)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var selfReferenceCategories = {
	__proto__: null,
	'conditions-main-fallback': true,
	conditions: true,
	'broken-dir-slash-conditions-dot-segments': true,
	'broken-dir-slash-conditions-dot-segments+null-fallthrough': true,
	'broken-dir-slash-conditions-dot-segments+require-null-fallthrough': true,
	'broken-dir-slash-conditions': true,
	patterns: true,
	'pattern-trailers': true,
	'pattern-trailers-no-node-addons': true,
	'pattern-trailers+json-imports': true,
	'pattern-trailers-no-dir-slash': true,
	'pattern-trailers-no-dir-slash+json-imports': true,
	'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports': true,
	'require-esm-no-ignore-invalid-exports': true,
	'require-esm': true,
	'strips-types': true
};

// Categories where, under `require`, a self-reference whose target file does not exist falls through to `node_modules` lookup
// (removed in 12.19 and 14.9)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var selfReferenceFallthroughCategories = {
	__proto__: null,
	'conditions-main-fallback': true,
	conditions: true,
	'broken-dir-slash-conditions-dot-segments': true,
	'broken-dir-slash-conditions-dot-segments+null-fallthrough': true,
	'broken-dir-slash-conditions-dot-segments+require-null-fallthrough': true
};

// Categories where, under `require`, a `null` value for a matched condition does not block resolution:
// the next matching condition is tried (removed in 12.19 and 14.9)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var requireNullFallthroughCategories = {
	__proto__: null,
	experimental: true,
	'conditions-main-fallback': true,
	'broken-dir-slash-conditions-dot-segments+null-fallthrough': true,
	'broken-dir-slash-conditions-dot-segments+require-null-fallthrough': true
};

// Categories where, under `import`, a `null` value for a matched condition does not block resolution:
// the next matching condition is tried (removed in 12.19 and 14.6)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var importNullFallthroughCategories = {
	__proto__: null,
	experimental: true,
	'conditions-main-fallback': true,
	'broken-dir-slash-conditions-dot-segments+null-fallthrough': true
};

// Categories that ignore an `exports` field that is not a string, array, or object (eg a number or boolean), as if it were absent
// (added in 21.5)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var ignoreInvalidExportsCategories = {
	__proto__: null,
	'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports': true,
	'require-esm': true,
	'strips-types': true
};

module.exports = makeGetCategoryFlags(isCategory, {
	patterns: patternsCategories,
	patternTrailers: patternTrailersCategories,
	dirSlash: dirSlashCategories,
	mainFallback: mainFallbackCategories,
	dotSegmentTargets: dotSegmentTargetsCategories,
	strictSegments: strictSegmentsCategories,
	legacyTargetLookup: legacyTargetLookupCategories,
	selfReference: selfReferenceCategories,
	selfReferenceFallthrough: selfReferenceFallthroughCategories,
	requireNullFallthrough: requireNullFallthroughCategories,
	importNullFallthrough: importNullFallthroughCategories,
	ignoreInvalidExports: ignoreInvalidExportsCategories
});
