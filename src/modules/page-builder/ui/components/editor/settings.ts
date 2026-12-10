'use client';

import { useState } from 'react';

export type TEditorSettings = { showGuides: boolean; confirmDelete: boolean };

const KEY = 'page-builder:editor';
const DEFAULTS: TEditorSettings = { showGuides: false, confirmDelete: true };

function read(): TEditorSettings {
	try {
		return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
	} catch {
		return DEFAULTS;
	}
}

/** How this browser likes the editor. The editor only renders once its page has loaded, never on the server */
export function useEditorSettings() {
	const [settings, setSettings] = useState(read);

	const update = (change: Partial<TEditorSettings>) => {
		const next = { ...settings, ...change };
		setSettings(next);
		try {
			localStorage.setItem(KEY, JSON.stringify(next));
		} catch {
			// Private browsing: the choice lasts until the page is left
		}
	};

	return [settings, update] as const;
}
