'use strict';

var test = require('tape');
var forEach = require('for-each');

var getFlagsForRange = require('../getFlagsForRange');
var getCategoriesForRange = require('../getCategoriesForRange');
var getCategory = require('../getCategory');
var getCategoryFlags = require('../getCategoryFlags');
var getRangePairs = require('../getRangePairs');

var boundaryVersions = require('./versions');

/** @typedef {import('../getCategoryFlags').CategoryFlags} CategoryFlags */
/** @typedef {keyof CategoryFlags} FlagName */

/** @type {{ [flag in FlagName]: 'feature' | 'restriction' }} */
var polarities = {
	patterns: 'feature',
	patternTrailers: 'feature',
	dirSlash: 'feature',
	mainFallback: 'feature',
	dotSegmentTargets: 'feature',
	strictSegments: 'restriction',
	legacyTargetLookup: 'feature',
	selfReference: 'feature',
	selfReferenceFallthrough: 'feature',
	requireNullFallthrough: 'feature',
	importNullFallthrough: 'feature',
	ignoreInvalidExports: 'feature'
};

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

test('getFlagsForRange', function (t) {
	t['throws'](
		function () { getFlagsForRange('not a version'); },
		TypeError,
		'invalid version range throws'
	);

	t['throws'](
		function () { getFlagsForRange('>= 3 < 2'); },
		RangeError,
		'a range matching no category throws'
	);

	t.deepEqual(
		getFlagsForRange(process.version),
		getCategoryFlags(getCategory(process.version)),
		'the current version yields its category flags'
	);

	forEach(boundaryVersions, function (version) {
		t.deepEqual(
			getFlagsForRange(version),
			getCategoryFlags(getCategory(version)),
			'boundary version ' + version + ' yields its category flags'
		);
	});

	t.test('flag polarities', function (st) {
		var pairs = getRangePairs();

		forEach(flagNames, function (flag) {
			var withFlag = pairs.filter(function (pair) { return getCategoryFlags(pair[1])[flag]; });
			var withoutFlag = pairs.filter(function (pair) { return !getCategoryFlags(pair[1])[flag]; });

			st.ok(withFlag.length > 0 && withoutFlag.length > 0, flag + ': is true in some categories and false in others');

			forEach(withFlag, function (a) {
				forEach(withoutFlag, function (b) {
					var range = a[0] + ' || ' + b[0];
					st.equal(
						getFlagsForRange(range)[flag],
						polarities[flag] === 'restriction',
						flag + ' (' + polarities[flag] + '): ' + a[1] + ' + ' + b[1] + ' yields ' + (polarities[flag] === 'restriction')
					);
				});
			});
		});

		st.end();
	});

	t.test('every flag combines across all overlapping categories', function (st) {
		forEach([
			'*',
			'>= 12.17',
			'^13',
			'>= 14',
			'^14',
			'^16',
			'^17',
			'>= 20',
			'>= 21.5',
			'12.19 - 16.13'
		], function (range) {
			var categoryFlags = getCategoriesForRange(range).map(getCategoryFlags);
			var flags = getFlagsForRange(range);

			forEach(flagNames, function (flag) {
				var expected = polarities[flag] === 'feature'
					? categoryFlags.every(function (f) { return f[flag]; })
					: categoryFlags.some(function (f) { return f[flag]; });
				st.equal(flags[flag], expected, range + ': ' + flag + ' is ' + expected);
			});
		});

		st.end();
	});

	t.test('specific ranges', function (st) {
		/** @type {{ [range: string]: CategoryFlags }} */
		var expected = {
			'*': flagsWith(['strictSegments']),
			// spans 13.0 - 13.6 (no `require` self-reference) and 14.9+ (no `.`/`..` target segments)
			'>= 12.17': flagsWith(['strictSegments']),
			'^13': flagsWith(['dirSlash', 'dotSegmentTargets']),
			'13.7 - 13.12': flagsWith([
				'dirSlash',
				'dotSegmentTargets',
				'legacyTargetLookup',
				'selfReference',
				'selfReferenceFallthrough'
			]),
			'13.7 - 13.9': flagsWith([
				'dirSlash',
				'mainFallback',
				'dotSegmentTargets',
				'legacyTargetLookup',
				'selfReference',
				'selfReferenceFallthrough',
				'requireNullFallthrough',
				'importNullFallthrough'
			]),
			// `import` stopped falling through `null` in 14.6, `require` in 14.9
			'14.1 - 14.8': flagsWith([
				'dirSlash',
				'dotSegmentTargets',
				'selfReference',
				'selfReferenceFallthrough',
				'requireNullFallthrough'
			]),
			// spans `.`/`..` target segments (14.0 - 14.8) and strict segments (`^16.14 || >= 17.1`)
			'>= 14': flagsWith(['strictSegments', 'selfReference']),
			'^14': flagsWith(['dirSlash', 'selfReference']),
			'^16': flagsWith(['patterns', 'dirSlash', 'strictSegments', 'selfReference']),
			'^17': flagsWith(['patterns', 'patternTrailers', 'strictSegments', 'selfReference']),
			// 20.x never ignored a number/boolean `exports`
			'>= 20': flagsWith(['patterns', 'patternTrailers', 'strictSegments', 'selfReference']),
			'^20.19 || >= 22.12': flagsWith(['patterns', 'patternTrailers', 'strictSegments', 'selfReference']),
			'>= 21.5': flagsWith([
				'patterns',
				'patternTrailers',
				'strictSegments',
				'selfReference',
				'ignoreInvalidExports'
			])
		};

		forEach(expected, function (flags, range) {
			st.deepEqual(getFlagsForRange(String(range)), flags, 'flags for `' + range + '` are as expected');
		});

		st.end();
	});

	t.end();
});
