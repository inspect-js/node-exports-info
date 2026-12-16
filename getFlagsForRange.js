'use strict';

var makeGetFlagsForRange = require('node-package-field-info/makeGetFlagsForRange');

var getCategoriesForRange = require('./getCategoriesForRange');
var getCategoryFlags = require('./getCategoryFlags');

/** @type {typeof import('./getFlagsForRange')} */
module.exports = makeGetFlagsForRange(getCategoriesForRange, getCategoryFlags, {
	// `true` means something is supported or allowed: only guaranteed if `true` in every version
	patterns: 'feature',
	patternTrailers: 'feature',
	dirSlash: 'feature',
	mainFallback: 'feature',
	dotSegmentTargets: 'feature',
	legacyTargetLookup: 'feature',
	selfReference: 'feature',
	selfReferenceFallthrough: 'feature',
	requireNullFallthrough: 'feature',
	importNullFallthrough: 'feature',
	ignoreInvalidExports: 'feature',
	// `true` means something is rejected: applies if `true` in any version
	strictSegments: 'restriction'
});
