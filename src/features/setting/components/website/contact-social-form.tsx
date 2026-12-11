'use client';

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { SocialLinksInput } from '@/components/social-links-input';
import { SettingsSection } from './settings-section';
import { WhatsappFields } from './whatsapp-fields';

/** Social media, the map of the contact page and the WhatsApp button */
export function ContactSocialForm() {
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
						<CardContent className="pt-6">
							<WhatsappFields form={form} disabled={disabled} />
						</CardContent>
					</Card>
				</>
			)}
		</SettingsSection>
	);
}
