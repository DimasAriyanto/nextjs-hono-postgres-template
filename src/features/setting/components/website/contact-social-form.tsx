'use client';

import { useState } from 'react';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { SocialLinksInput } from '@/components/social-links-input';
import { TagsInput } from '@/components/ui/tags-input';
import { DEFAULT_CONTENT_LOCALE, type TContentLocale } from '@/contracts';
import { ContentLocaleSwitcher } from '../tabs/content-locale-switcher';
import { SettingsSection } from './settings-section';

/** Social media, the map of the contact page and the WhatsApp button */
export function ContactSocialForm() {
	const [contentLocale, setContentLocale] = useState<TContentLocale>(DEFAULT_CONTENT_LOCALE);

	return (
		<SettingsSection
			pick={(settings) => ({
				social_links: settings.social_links,
				maps_url: settings.maps_url ?? '',
				whatsapp_enabled: settings.whatsapp_enabled,
				translations: {
					whatsapp_welcome_message: settings.translations.whatsapp_welcome_message,
					whatsapp_greetings: settings.translations.whatsapp_greetings,
					whatsapp_quick_replies: settings.translations.whatsapp_quick_replies,
				},
			})}
		>
			{({ form, disabled }) => (
				<>
					<Card>
						<CardContent className="pt-6 space-y-6">
							<FormField control={form.control} name="maps_url" render={({ field }) => (
								<FormItem>
									<FormLabel>Maps Embed URL</FormLabel>
									<FormControl>
										<Input {...field} placeholder="https://www.google.com/maps/embed?pb=..." disabled={disabled} />
									</FormControl>
									<p className="text-sm text-muted-foreground">
										From Google Maps: Share → Embed a map → copy the src URL.
									</p>
									<FormMessage />
								</FormItem>
							)} />

							<FormField control={form.control} name="social_links" render={({ field }) => (
								<FormItem>
									<FormLabel>Social Media</FormLabel>
									<SocialLinksInput value={field.value ?? []} onChange={field.onChange} />
									<FormMessage />
								</FormItem>
							)} />
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6 space-y-4">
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

							<ContentLocaleSwitcher value={contentLocale} onChange={setContentLocale} />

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
						</CardContent>
					</Card>
				</>
			)}
		</SettingsSection>
	);
}
