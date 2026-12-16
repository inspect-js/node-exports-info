'use strict';

var makeGetCategoryInfo = require('node-package-field-info/makeGetCategoryInfo');

var getConditionsForRange = require('./getConditionsForRange');
var getFlagsForRange = require('./getFlagsForRange');

/** @type {typeof import('./getInfoForRange')} */
module.exports = makeGetCategoryInfo(getConditionsForRange, getFlagsForRange);
