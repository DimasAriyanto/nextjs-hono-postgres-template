'use client';

import { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { TagsInput } from '@/components/ui/tags-input';
import { DEFAULT_CONTENT_LOCALE, type TContentLocale, type TUpdateSettingRequest } from '@/contracts';
import { ContentLocaleSwitcher } from '../tabs/content-locale-switcher';

/**
 * The chat button: whether it shows, and what it says in each language. A screen with a
 * language switcher of its own passes `locale`.
 */
export function WhatsappFields({ form, disabled, locale }: { form: UseFormReturn<TUpdateSettingRequest>; disabled: boolean; locale?: TContentLocale }) {
	const [ownLocale, setOwnLocale] = useState<TContentLocale>(DEFAULT_CONTENT_LOCALE);
	const contentLocale = locale ?? ownLocale;

	return (
		<div className="space-y-4">
			<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
				<div>
					<FormLabel className="text-base font-semibold">WhatsApp Floating Widget</FormLabel>
					<p className="text-sm text-muted-foreground">Configure floating chat widget visibility and localized response messages.</p>
				</div>
				<FormField control={form.control} name="whatsapp_enabled" render={({ field }) => (
					<FormItem>
						<div className="flex items-center gap-2">
							<FormLabel className="text-sm text-muted-foreground">Enable Widget</FormLabel>
							<FormControl>
								<Switch checked={field.value ?? true} onCheckedChange={field.onChange} disabled={disabled} />
							</FormControl>
						</div>
						<FormMessage />
					</FormItem>
				)} />
			</div>

			<hr className="my-2 border-border" />

			{!locale && <ContentLocaleSwitcher value={contentLocale} onChange={setOwnLocale} />}

			<FormField control={form.control} name={`translations.whatsapp_welcome_message.${contentLocale}`} render={({ field }) => (
				<FormItem>
					<FormLabel>Welcome Message</FormLabel>
					<FormControl>
						<Textarea
							value={field.value ?? ''}
							onChange={field.onChange}
							placeholder="Hi! How can we help you today?"
							rows={2}
							disabled={disabled}
						/>
					</FormControl>
					<p className="text-sm text-muted-foreground">Main message shown inside the chat widget modal.</p>
					<FormMessage />
				</FormItem>
			)} />

			<FormField control={form.control} name={`translations.whatsapp_greetings.${contentLocale}`} render={({ field }) => (
				<FormItem>
					<FormLabel>Floating Bubble Greetings (Rotating)</FormLabel>
					<FormControl>
						<TagsInput
							value={field.value ?? []}
							onChange={field.onChange}
							placeholder="Type greeting and press Enter..."
							disabled={disabled}
						/>
					</FormControl>
					<p className="text-sm text-muted-foreground">Short messages that rotate automatically over the floating button.</p>
					<FormMessage />
				</FormItem>
			)} />

			<FormField control={form.control} name={`translations.whatsapp_quick_replies.${contentLocale}`} render={({ field }) => (
				<FormItem>
					<FormLabel>Quick Replies / Topic Suggestions</FormLabel>
					<FormControl>
						<TagsInput
							value={field.value ?? []}
							onChange={field.onChange}
							placeholder="Type topic option and press Enter..."
							disabled={disabled}
						/>
					</FormControl>
					<p className="text-sm text-muted-foreground">Suggested question chips visitors can click to auto-fill the chat input.</p>
					<FormMessage />
				</FormItem>
			)} />
		</div>
	);
}
