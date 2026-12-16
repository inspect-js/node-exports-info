'use strict';

var test = require('tape');
var forEach = require('for-each');

var getConditionsForCategory = require('../getConditionsForCategory');
var getRangePairs = require('../getRangePairs');

test('getConditionsForCategory', function (t) {
	t['throws'](
		// @ts-expect-error
		function () { getConditionsForCategory('not a category'); },
		RangeError,
		'invalid category throws'
	);

	forEach(getRangePairs(), function (pair) {
		var category = pair[1];
		t.test('category: ' + category, function (st) {
			if (category === 'broken' || category === 'pre-exports') {
				st.equal(
					getConditionsForCategory(category),
					null,
					'category that does not support conditions, yields null'
				);
			} else {
				var conditions = getConditionsForCategory(category);
				st.ok(Array.isArray(conditions), 'moduleSystem none: returns an array');

				var requireConditions = getConditionsForCategory(category, 'require');
				st.ok(Array.isArray(requireConditions), 'moduleSystem require: returns an array');

				var importConditions = getConditionsForCategory(category, 'import');
				st.ok(Array.isArray(importConditions), 'moduleSystem import: returns an array');

				st['throws'](
					// @ts-expect-error
					function () { getConditionsForCategory(category, 'not a thing'); },
					TypeError,
					'invalid moduleSystem throws'
				);
			}

			st.end();
		});
	});

	t.deepEqual(
		getConditionsForCategory('experimental'),
		['default'],
		'`experimental` only has the `default` condition'
	);
	/** @type {import('../types').Category[]} */
	var baseConditionCategories = [
		'conditions-main-fallback',
		'conditions',
		'broken-dir-slash-conditions-dot-segments',
		'broken-dir-slash-conditions-dot-segments+null-fallthrough',
		'broken-dir-slash-conditions-dot-segments+require-null-fallthrough',
		'broken-dir-slash-conditions'
	];
	forEach(baseConditionCategories, function (category) {
		t.deepEqual(
			getConditionsForCategory(category),
			['import', 'node', 'require', 'default'],
			'`' + category + '` has the base conditions'
		);
	});
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports` has the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('require-esm-no-ignore-invalid-exports'),
		['import', 'node-addons', 'node', 'require', 'module-sync', 'default'],
		'`require-esm-no-ignore-invalid-exports` has both `node-addons` and `module-sync`'
	);
	t.deepEqual(
		getConditionsForCategory('require-esm'),
		['import', 'node-addons', 'node', 'require', 'module-sync', 'default'],
		'`require-esm` has both `node-addons` and `module-sync`'
	);

	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-node-addons'),
		['import', 'node', 'require', 'default'],
		'`pattern-trailers-no-node-addons` omits the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers` includes the `node-addons` condition'
	);

	t.end();
});
