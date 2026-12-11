import path from 'node:path';

const MODULES = path.resolve(import.meta.dirname, '../src/modules');
const PUBLIC = ['contracts', 'server/public', 'ui/public'];

/** `{ module, file }` for a path inside a module, with `file` relative to the module and without extension */
function locate(target) {
	const [module, ...rest] = path.relative(MODULES, target).split(path.sep);
	if (!module || module === '..' || module === '_generated' || !rest.length) return null;

	return { module, file: rest.join('/').replace(/\.(ts|tsx)$/, '') };
}

/** A module may only import the public entries of another module */
const boundaries = {
	meta: {
		type: 'problem',
		schema: [],
		messages: {
			private: '"{{file}}" is private to module "{{module}}". Import from its server/public, ui/public or contracts.',
		},
	},
	create(context) {
		const from = locate(context.filename);
		if (!from) return {};

		const check = (node) => {
			const source = node?.value;
			if (typeof source !== 'string') return;

			let target;
			if (source.startsWith('.')) target = path.resolve(path.dirname(context.filename), source);
			else if (source.startsWith('@/modules/')) target = path.join(MODULES, source.slice('@/modules/'.length));
			else return;

			const to = locate(target);
			if (!to || to.module === from.module || PUBLIC.includes(to.file)) return;
			// drizzle-kit reads schema files itself, so a foreign key needs the other table's schema file
			if (from.file === 'server/schema' && to.file === 'server/schema') return;

			context.report({ node, messageId: 'private', data: to });
		};

		return {
			ImportDeclaration: (node) => check(node.source),
			ExportNamedDeclaration: (node) => check(node.source),
			ExportAllDeclaration: (node) => check(node.source),
			ImportExpression: (node) => check(node.source),
			TSImportType: (node) => check(node.source ?? node.argument?.literal),
		};
	},
};

export default boundaries;
