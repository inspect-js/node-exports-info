'use strict';

var makeGetCategory = require('node-package-field-info/makeGetCategory');

var ranges = require('./ranges');

/** @type {typeof import('./getCategory')} */
module.exports = makeGetCategory(ranges);
