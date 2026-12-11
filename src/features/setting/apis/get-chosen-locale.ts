import { cookies } from 'next/headers';
import { CONTENT_LOCALE_COOKIE } from '@/i18n/config';
import type { TContentLocale } from '@/contracts';
import { getContentLocale } from './get-content-locale';

/**
 * The language the visitor picked, or `undefined` before they pick one. For content with its
 * own address per language, where the address then says which language is meant.
 */
export async function getChosenLocale(): Promise<TContentLocale | undefined> {
	return (await cookies()).has(CONTENT_LOCALE_COOKIE) ? getContentLocale() : undefined;
}
