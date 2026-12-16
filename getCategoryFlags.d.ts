import type { Category } from './types';

declare namespace getCategoryFlags {
	interface CategoryFlags {
		patterns: boolean;
		patternTrailers: boolean;
		dirSlash: boolean;
		mainFallback: boolean;
		dotSegmentTargets: boolean;
		strictSegments: boolean;
		legacyTargetLookup: boolean;
		selfReference: boolean;
		selfReferenceFallthrough: boolean;
		requireNullFallthrough: boolean;
		importNullFallthrough: boolean;
		ignoreInvalidExports: boolean;
	}
}

declare function getCategoryFlags(category: Category): getCategoryFlags.CategoryFlags;

export = getCategoryFlags;
