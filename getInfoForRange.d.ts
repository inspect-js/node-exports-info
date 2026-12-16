import type getCategoryInfo from './getCategoryInfo';

declare function getInfoForRange(
	range: string,
	moduleSystem?: 'import' | 'require'
): getCategoryInfo.CategoryInfo;

export = getInfoForRange;
