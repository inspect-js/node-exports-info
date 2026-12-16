'use strict';

var makeGetConditionsForRange = require('node-package-field-info/makeGetConditionsForRange');

var getCategoriesForRange = require('./getCategoriesForRange');
var getConditionsForCategory = require('./getConditionsForCategory');

/** @type {typeof import('./getConditionsForRange')} */
module.exports = makeGetConditionsForRange(getCategoriesForRange, getConditionsForCategory);
