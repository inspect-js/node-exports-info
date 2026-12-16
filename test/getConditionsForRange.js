'use strict';

var test = require('tape');
var forEach = require('for-each');

var getConditionsForRange = require('../getConditionsForRange');
var getConditionsForCategory = require('../getConditionsForCategory');
var getCategory = require('../getCategory');

var boundaryVersions = require('./versions');

test('getConditionsForRange', function (t) {
	t['throws'](
		function () { getConditionsForRange('not a version'); },
		TypeError,
		'invalid version range throws'
	);

	t['throws'](
		function () { getConditionsForRange('>= 3 < 2'); },
		RangeError,
		'a range matching no category throws'
	);

	t['throws'](
		// @ts-expect-error
		function () { getConditionsForRange('>= 16', 'not a thing'); },
		TypeError,
		'invalid moduleSystem throws'
	);

	forEach(boundaryVersions, function (version) {
		t.deepEqual(
			getConditionsForRange(version),
			getConditionsForCategory(getCategory(version)),
			'boundary version ' + version + ' yields its category conditions'
		);
	});

	t.equal(getConditionsForRange('< 12.17'), null, 'a range without `exports` yields null');
	t.equal(getConditionsForRange('13.0 - 13.1'), null, 'a range without conditions yields null');
	t.equal(
		getConditionsForRange('>= 12.17'),
		null,
		'a range partially without conditions yields null'
	);
	t.equal(
		getConditionsForRange('>= 13', 'import'),
		null,
		'a range partially without conditions yields null, in import mode'
	);

	t.deepEqual(
		getConditionsForRange('>= 13.2'),
		['default'],
		'a range including default-only versions yields only `default`'
	);

	t.deepEqual(
		getConditionsForRange('>= 13.7'),
		['import', 'node', 'require', 'default'],
		'a range including versions without `node-addons` omits it'
	);
	t.deepEqual(
		getConditionsForRange('>= 13.7', 'require'),
		['node', 'require', 'default'],
		'a range including versions without `node-addons` omits it, in require mode'
	);
	t.deepEqual(
		getConditionsForRange('>= 13.7', 'import'),
		['import', 'node', 'default'],
		'a range including versions without `node-addons` omits it, in import mode'
	);

	t.deepEqual(
		getConditionsForRange('>= 16.10'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'a range including versions without `module-sync` omits it'
	);
	t.deepEqual(
		getConditionsForRange('>= 20.19'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'a range including 21.x omits `module-sync`'
	);
	t.deepEqual(
		getConditionsForRange('^20.19 || >= 22.12'),
		['import', 'node-addons', 'node', 'require', 'module-sync', 'default'],
		'a range where every version has `module-sync` includes it'
	);
	t.deepEqual(
		getConditionsForRange('>= 22.12', 'require'),
		['node-addons', 'node', 'require', 'module-sync', 'default'],
		'a range where every version has `module-sync` includes it, in require mode'
	);

	t.end();
});
