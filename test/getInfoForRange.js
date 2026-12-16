'use strict';

var test = require('tape');

var getInfoForRange = require('../getInfoForRange');
var getConditionsForRange = require('../getConditionsForRange');
var getFlagsForRange = require('../getFlagsForRange');

test('getInfoForRange', function (t) {
	t.deepEqual(
		getInfoForRange('>= 14'),
		{
			conditions: getConditionsForRange('>= 14', 'require'),
			flags: getFlagsForRange('>= 14')
		},
		'combines require-mode range conditions and range flags by default'
	);

	t.deepEqual(
		getInfoForRange('>= 16.10', 'import'),
		{
			conditions: getConditionsForRange('>= 16.10', 'import'),
			flags: getFlagsForRange('>= 16.10')
		},
		'passes the moduleSystem through to the range conditions'
	);

	t.deepEqual(
		getInfoForRange('>= 12'),
		{ conditions: null, flags: getFlagsForRange('>= 12') },
		'a range partially without `exports` yields null conditions'
	);

	t['throws'](
		function () { getInfoForRange('not a version'); },
		TypeError,
		'invalid version range throws'
	);

	t.end();
});
