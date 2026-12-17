'use strict';

var makeGetRange = require('node-package-field-info/makeGetRange');

var ranges = require('./ranges');

/** @type {typeof import('./getRange')} */
module.exports = makeGetRange(ranges);
