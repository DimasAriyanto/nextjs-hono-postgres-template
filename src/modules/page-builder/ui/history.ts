/** Undo and redo for the editor. Pure, so it can be tested without a browser */
import type { TPageDocument } from '@/modules/page-builder/contracts';

export type THistory = {
	past: TPageDocument[];
	present: TPageDocument;
	future: TPageDocument[];
	/** What the latest change was about, and when */
	lastKey: string | null;
	lastAt: number;
};

const LIMIT = 100;
// Keystrokes closer together than this undo as one step
const MERGE_MS = 1000;

export const createHistory = (present: TPageDocument): THistory => ({ past: [], present, future: [], lastKey: null, lastAt: 0 });

/** Changes sharing a `key` in quick succession are merged, such as typing into one field */
export function record(history: THistory, next: TPageDocument, key: string | null, now: number): THistory {
	if (next === history.present) return history;

	const merge = key !== null && key === history.lastKey && now - history.lastAt < MERGE_MS;

	return {
		past: merge ? history.past : [...history.past, history.present].slice(-LIMIT),
		present: next,
		future: [],
		lastKey: key,
		lastAt: now,
	};
}

export function undo(history: THistory): THistory {
	const previous = history.past.at(-1);
	if (!previous) return history;

	return { past: history.past.slice(0, -1), present: previous, future: [history.present, ...history.future], lastKey: null, lastAt: 0 };
}

export function redo(history: THistory): THistory {
	const [next, ...future] = history.future;
	if (!next) return history;

	return { past: [...history.past, history.present], present: next, future, lastKey: null, lastAt: 0 };
}

/** Swaps the current document without creating a step, for the copy the server sends back */
export const replacePresent = (history: THistory, present: TPageDocument): THistory => ({ ...history, present, lastKey: null });
