import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import moduleBoundaries from './scripts/eslint-module-boundaries.mjs';

const eslintConfig = [
	...nextCoreWebVitals,
	...nextTypescript,
	{
		// Module UI and contracts ship to the browser — they reach the server through the API only
		files: ['src/modules/*/ui/**', 'src/modules/*/contracts.ts', 'src/modules/*/widgets.ts', 'src/modules/*/home.tsx', 'src/modules/*/site.ts', 'src/modules/*/sitemap.ts'],
		rules: {
			'no-restricted-imports': ['error', { patterns: ['@/server', '@/server/**', '**/server/**'] }],
		},
	},
	{
		files: ['src/modules/**/*.{ts,tsx}'],
		plugins: { modules: { rules: { boundaries: moduleBoundaries } } },
		rules: { 'modules/boundaries': 'error' },
	},
	{
		ignores: ['node_modules/**', '.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'module-store/**', 'reference/**'],
	},
];

export default eslintConfig;
