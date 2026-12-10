'use client';

import type { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { BusinessHoursInput } from '@/components/business-hours-input';
import { PhoneInput } from '@/components/ui/phone-input';
import type { TUpdateSettingRequest } from '@/contracts';

interface ContactTabProps {
	form: UseFormReturn<TUpdateSettingRequest>;
	isSaving: boolean;
}

export function ContactTab({ form, isSaving }: ContactTabProps) {
	return (
		<Card>
			<CardContent className="pt-6 space-y-6">
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormField control={form.control} name="contact_email" render={({ field }) => (
						<FormItem>
							<FormLabel>Email</FormLabel>
							<FormControl><Input {...field} type="email" placeholder="hello@example.com" disabled={isSaving} /></FormControl>
							<FormMessage />
						</FormItem>
					)} />

					<FormField control={form.control} name="contact_phone" render={({ field }) => (
						<FormItem>
							<FormLabel>Phone Number</FormLabel>
							<FormControl><PhoneInput value={field.value} onChange={field.onChange} disabled={isSaving} /></FormControl>
							<FormMessage />
						</FormItem>
					)} />
				</div>

				<FormField control={form.control} name="address" render={({ field }) => (
					<FormItem>
						<FormLabel>Address</FormLabel>
						<FormControl><Textarea {...field} placeholder="Company address" disabled={isSaving} rows={2} /></FormControl>
						<FormMessage />
					</FormItem>
				)} />

				<FormField control={form.control} name="business_hours" render={({ field }) => (
					<FormItem>
						<FormLabel>Business Hours</FormLabel>
						<BusinessHoursInput value={field.value ?? []} onChange={field.onChange} disabled={isSaving} />
						<FormMessage />
					</FormItem>
				)} />
			</CardContent>
		</Card>
	);
}
