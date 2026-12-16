import type { Condition } from './types';

declare function getConditionsForRange(
	range: string,
	moduleSystem?: 'import' | 'require'
): Condition[] | null;

export = getConditionsForRange;
