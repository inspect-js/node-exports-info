'use strict';

var test = require('tape');
var forEach = require('for-each');

var getCategoryFlags = require('../getCategoryFlags');
var getRangePairs = require('../getRangePairs');

/** @typedef {import('../getCategoryFlags').CategoryFlags} CategoryFlags */
/** @typedef {keyof CategoryFlags} FlagName */

/** @type {FlagName[]} */
var flagNames = [
	'patterns',
	'patternTrailers',
	'dirSlash',
	'mainFallback',
	'dotSegmentTargets',
	'strictSegments',
	'legacyTargetLookup',
	'selfReference',
	'selfReferenceFallthrough',
	'requireNullFallthrough',
	'importNullFallthrough',
	'ignoreInvalidExports'
];

/** @type {(trueFlags: FlagName[]) => CategoryFlags} */
var flagsWith = function flagsWith(trueFlags) {
	/** @type {CategoryFlags} */
	var flags = {
		patterns: false,
		patternTrailers: false,
		dirSlash: false,
		mainFallback: false,
		dotSegmentTargets: false,
		strictSegments: false,
		legacyTargetLookup: false,
		selfReference: false,
		selfReferenceFallthrough: false,
		requireNullFallthrough: false,
		importNullFallthrough: false,
		ignoreInvalidExports: false
	};
	forEach(trueFlags, function (flag) {
		flags[flag] = true;
	});
	return flags;
};

test('getCategoryFlags', function (t) {
	t['throws'](
		// @ts-expect-error
		function () { getCategoryFlags('not a category'); },
		RangeError,
		'invalid category throws'
	);

	forEach(getRangePairs(), function (pair) {
		var category = pair[1];
		t.test('category: ' + category, function (st) {
			var flags = getCategoryFlags(category);

			st.ok(
				flags && typeof flags === 'object',
				'returns an object'
			);
			st.deepEqual(
				Object.keys(flags).sort(),
				flagNames.slice().sort(),
				'has exactly the expected flags'
			);
			forEach(flagNames, function (flag) {
				st.equal(typeof flags[flag], 'boolean', 'has boolean ' + flag + ' flag');
			});

			if (flags.patternTrailers) {
				st.ok(flags.patterns, 'patternTrailers implies patterns');
			}

			if (flags.dotSegmentTargets) {
				st.notOk(flags.strictSegments, 'dotSegmentTargets implies not strictSegments');
				st.ok(flags.dirSlash, 'dotSegmentTargets implies dirSlash');
			}

			if (flags.mainFallback || flags.legacyTargetLookup || flags.selfReferenceFallthrough) {
				st.ok(flags.dotSegmentTargets, 'pre-14.9 behaviors imply dotSegmentTargets');
			}

			if (flags.selfReferenceFallthrough) {
				st.ok(flags.selfReference, 'selfReferenceFallthrough implies selfReference');
			}

			if (flags.importNullFallthrough) {
				st.ok(flags.requireNullFallthrough, 'importNullFallthrough implies requireNullFallthrough');
			}

			if (flags.ignoreInvalidExports) {
				st.ok(flags.strictSegments, 'ignoreInvalidExports implies strictSegments');
			}

			st.end();
		});
	});

	t.test('specific category flags', function (st) {
		/** @type {{ [k in import('../types').Category]: CategoryFlags }} */
		var expected = {
			'pre-exports': flagsWith([]),
			broken: flagsWith([
				'dirSlash',
				'dotSegmentTargets',
				'legacyTargetLookup'
			]),
			experimental: flagsWith([
				'dirSlash',
				'mainFallback',
				'dotSegmentTargets',
				'legacyTargetLookup',
				'requireNullFallthrough',
				'importNullFallthrough'
			]),
			'conditions-main-fallback': flagsWith([
				'dirSlash',
				'mainFallback',
				'dotSegmentTargets',
				'legacyTargetLookup',
				'selfReference',
				'selfReferenceFallthrough',
				'requireNullFallthrough',
				'importNullFallthrough'
			]),
			conditions: flagsWith([
				'dirSlash',
				'dotSegmentTargets',
				'legacyTargetLookup',
				'selfReference',
				'selfReferenceFallthrough'
			]),
			'broken-dir-slash-conditions-dot-segments': flagsWith([
				'dirSlash',
				'dotSegmentTargets',
				'selfReference',
				'selfReferenceFallthrough'
			]),
			'broken-dir-slash-conditions-dot-segments+null-fallthrough': flagsWith([
				'dirSlash',
				'dotSegmentTargets',
				'selfReference',
				'selfReferenceFallthrough',
				'requireNullFallthrough',
				'importNullFallthrough'
			]),
			'broken-dir-slash-conditions-dot-segments+require-null-fallthrough': flagsWith([
				'dirSlash',
				'dotSegmentTargets',
				'selfReference',
				'selfReferenceFallthrough',
				'requireNullFallthrough'
			]),
			'broken-dir-slash-conditions': flagsWith([
				'dirSlash',
				'selfReference'
			]),
			patterns: flagsWith([
				'patterns',
				'dirSlash',
				'selfReference'
			]),
			'pattern-trailers-no-node-addons': flagsWith([
				'patterns',
				'patternTrailers',
				'dirSlash',
				'selfReference'
			]),
			'pattern-trailers': flagsWith([
				'patterns',
				'patternTrailers',
				'dirSlash',
				'selfReference'
			]),
			'pattern-trailers+json-imports': flagsWith([
				'patterns',
				'patternTrailers',
				'dirSlash',
				'strictSegments',
				'selfReference'
			]),
			'pattern-trailers-no-dir-slash': flagsWith([
				'patterns',
				'patternTrailers',
				'selfReference'
			]),
			'pattern-trailers-no-dir-slash+json-imports': flagsWith([
				'patterns',
				'patternTrailers',
				'strictSegments',
				'selfReference'
			]),
			'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports': flagsWith([
				'patterns',
				'patternTrailers',
				'strictSegments',
				'selfReference',
				'ignoreInvalidExports'
			]),
			'require-esm-no-ignore-invalid-exports': flagsWith([
				'patterns',
				'patternTrailers',
				'strictSegments',
				'selfReference'
			]),
			'require-esm': flagsWith([
				'patterns',
				'patternTrailers',
				'strictSegments',
				'selfReference',
				'ignoreInvalidExports'
			]),
			'strips-types': flagsWith([
				'patterns',
				'patternTrailers',
				'strictSegments',
				'selfReference',
				'ignoreInvalidExports'
			])
		};

		forEach(getRangePairs(), function (pair) {
			var category = pair[1];
			st.deepEqual(getCategoryFlags(category), expected[category], category + ' has the expected flags');
		});

		st.end();
	});

	t.end();
});
