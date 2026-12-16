'use strict';

var test = require('tape');
var forEach = require('for-each');
var semver = require('semver');

var getCategory = require('../getCategory');
var getRange = require('../getRange');

var boundaryVersions = require('./versions');

test('getCategory', function (t) {
	t['throws'](
		function () { getCategory('not a version'); },
		RangeError,
		'invalid version throws'
	);
	t['throws'](
		function () { getCategory('^1.2.3'); },
		RangeError,
		'semver range throws'
	);

	t.doesNotThrow(
		function () { getCategory(process.version); },
		'current node version has a category'
	);

	forEach(boundaryVersions, function (version) {
		t.test('boundary version: ' + version, function (st) {
			st.test('default version', function (s2t) {
				var origVersion = process.version;
				Object.defineProperty(process, 'version', { value: version });
				s2t.teardown(function () { Object.defineProperty(process, 'version', { value: origVersion }); });

				s2t.equal(
					getCategory(),
					getCategory(version),
					'category with an explicit version matches the defaulted process.version'
				);

				s2t.end();
			});

			var range = getRange(getCategory(version));
			st.ok(
				semver.satisfies(version, range),
				'version ' + version + ' satisfies range ' + range
			);

			st.end();
		});
	});

	t.test('expected categories', function (st) {
		forEach({
			'v12.16.3': 'pre-exports',
			'v12.17.0': 'broken-dir-slash-conditions-dot-segments+null-fallthrough',
			'v12.18.4': 'broken-dir-slash-conditions-dot-segments+null-fallthrough',
			'v12.19.0': 'broken-dir-slash-conditions',
			'v12.19.1': 'broken-dir-slash-conditions',
			'v12.20.0': 'patterns',
			'v12.22.12': 'patterns',
			'v13.0.0': 'broken',
			'v13.1.0': 'broken',
			'v13.2.0': 'experimental',
			'v13.6.0': 'experimental',
			'v13.7.0': 'conditions-main-fallback',
			'v13.8.0': 'conditions-main-fallback',
			'v13.9.0': 'conditions-main-fallback',
			'v13.10.1': 'conditions',
			'v13.12.0': 'conditions',
			'v13.13.0': 'broken-dir-slash-conditions-dot-segments',
			'v13.14.0': 'broken-dir-slash-conditions-dot-segments+null-fallthrough',
			'v14.0.0': 'broken-dir-slash-conditions-dot-segments',
			'v14.1.0': 'broken-dir-slash-conditions-dot-segments+null-fallthrough',
			'v14.5.0': 'broken-dir-slash-conditions-dot-segments+null-fallthrough',
			'v14.6.0': 'broken-dir-slash-conditions-dot-segments+require-null-fallthrough',
			'v14.8.0': 'broken-dir-slash-conditions-dot-segments+require-null-fallthrough',
			'v14.9.0': 'broken-dir-slash-conditions',
			'v14.12.0': 'broken-dir-slash-conditions',
			'v14.13.1': 'patterns',
			'v14.18.3': 'patterns',
			'v14.19.0': 'pattern-trailers',
			'v15.0.0': 'patterns',
			'v16.0.0': 'patterns',
			'v16.9.1': 'pattern-trailers-no-node-addons',
			'v16.10.0': 'pattern-trailers',
			'v16.13.2': 'pattern-trailers',
			'v16.14.0': 'pattern-trailers+json-imports',
			'v16.20.2': 'pattern-trailers+json-imports',
			'v17.0.1': 'pattern-trailers-no-dir-slash',
			'v17.1.0': 'pattern-trailers-no-dir-slash+json-imports',
			'v20.18.3': 'pattern-trailers-no-dir-slash+json-imports',
			'v20.19.6': 'require-esm-no-ignore-invalid-exports',
			'v20.20.2': 'require-esm-no-ignore-invalid-exports',
			'v21.4.0': 'pattern-trailers-no-dir-slash+json-imports',
			'v21.5.0': 'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports',
			'v22.0.0': 'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports',
			'v22.11.0': 'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports',
			'v22.12.0': 'require-esm',
			'v22.18.0': 'strips-types',
			'v23.5.0': 'require-esm',
			'v23.6.0': 'strips-types'
		}, function (category, version) {
			st.equal(getCategory(version), category, version + ' is in category ' + category);
		});

		st.end();
	});

	t.end();
});
