'use strict';

/** @type {typeof import('./ranges.d.ts')} */
module.exports = {
	__proto__: null,
	'>= 23.6 || ^22.18': 'strips-types', // added in 23.6, backported to 22.18
	'23 - 23.5 || 22.12 - 22.17': 'require-esm', // added in 23.0, 22.12
	'^20.19': 'require-esm-no-ignore-invalid-exports', // require-esm backported to 20.19, but 20.x never ignored a non-string/array/object `exports`
	'^21.5 || 22 - 22.11': 'pattern-trailers-no-dir-slash+json-imports+ignore-invalid-exports', // a number/boolean `exports` is ignored from 21.5
	'17.1 - 19 || 20 - 20.18 || 21.0 - 21.4': 'pattern-trailers-no-dir-slash+json-imports',
	'17.0': 'pattern-trailers-no-dir-slash',
	'^16.14': 'pattern-trailers+json-imports',
	'^14.19 || 16.10 - 16.13': 'pattern-trailers',
	'16.9.x': 'pattern-trailers-no-node-addons', // node-addons added in 14.19/16.10, so 16.9 has trailers without it
	'^12.20 || 14.13 - 14.18 || 15.x || 16.0 - 16.8': 'patterns',
	'12.19.x || 14.9 - 14.12': 'broken-dir-slash-conditions', // `.`/`..` target segments rejected in 12.19, 14.9
	'14.6 - 14.8': 'broken-dir-slash-conditions-dot-segments+require-null-fallthrough', // `import` stopped falling through `null` in 14.6, `require` in 14.9
	'12.17 - 12.18 || ^13.14 || 14.1 - 14.5': 'broken-dir-slash-conditions-dot-segments+null-fallthrough',
	'13.13 || 14.0': 'broken-dir-slash-conditions-dot-segments', // `require` stopped extension/directory lookup on targets in 13.13
	'13.10 - 13.12': 'conditions', // `main` fallback removed in 13.10
	'13.7 - 13.9': 'conditions-main-fallback', // conditions unflagged in 13.7
	'13.2 - 13.6': 'experimental',
	'13.0 - 13.1': 'broken',
	'< 12.17': 'pre-exports'
};
