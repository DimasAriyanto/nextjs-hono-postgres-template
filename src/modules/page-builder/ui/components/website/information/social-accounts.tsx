'use client';

import { Link2, Plus, Trash2 } from 'lucide-react';
import { Icon } from '@/components/icon';
import { SOCIAL_PLATFORMS, getSocialPlatform, type TSocialLink } from '@/components/social-platforms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const LIMIT = 6;

export function SocialAccounts({ value, onChange, disabled }: { value: TSocialLink[]; onChange: (accounts: TSocialLink[]) => void; disabled: boolean }) {
	const set = (index: number, change: Partial<TSocialLink>) => onChange(value.map((account, i) => (i === index ? { ...account, ...change } : account)));
	const add = () => {
		const used = new Set(value.map((account) => account.platform));
		onChange([...value, { platform: (SOCIAL_PLATFORMS.find((platform) => !used.has(platform.value)) ?? SOCIAL_PLATFORMS[0]).value, url: '' }]);
	};

	return (
		<div className="grid gap-3">
			<div className="flex items-center justify-between gap-3">
				<p className="text-sm font-medium">Accounts</p>
				<div className="flex items-center gap-3">
					<span className="text-muted-foreground text-xs tabular-nums">({value.length}/{LIMIT})</span>
					<Button type="button" variant="outline" size="icon-sm" aria-label="Add social account" title={value.length < LIMIT ? 'Add social account' : `At most ${LIMIT} accounts`} disabled={disabled || value.length >= LIMIT} onClick={add}>
						<Plus />
					</Button>
				</div>
			</div>

			{value.map((account, index) => (
				<div key={index} className="grid gap-2 rounded-md border p-3 sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:items-end">
					<div className="grid gap-2">
						<span className="text-sm font-medium">Platform</span>
						<Select value={account.platform} onValueChange={(platform) => set(index, { platform })} disabled={disabled}>
							<SelectTrigger aria-label={`Platform of account ${index + 1}`} className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{SOCIAL_PLATFORMS.map((platform) => (
									<SelectItem key={platform.value} value={platform.value}>
										<span className="flex items-center gap-2">
											<Icon name={platform.icon} className="size-3.5" />
											{platform.label}
										</span>
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="grid gap-2">
						<span className="text-sm font-medium">URL</span>
						<div className="relative">
							<Link2 className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
							<Input type="url" aria-label={`Address of account ${index + 1}`} placeholder={getSocialPlatform(account.platform).placeholder} value={account.url} onChange={(e) => set(index, { url: e.target.value })} disabled={disabled} className="pl-9" />
						</div>
					</div>
					<Button type="button" variant="outline" size="icon" className="text-destructive hover:text-destructive" aria-label={`Delete account ${index + 1}`} disabled={disabled} onClick={() => onChange(value.filter((_, i) => i !== index))}>
						<Trash2 />
					</Button>
				</div>
			))}

			{value.length === 0 && <p className="text-muted-foreground rounded-md border border-dashed p-5 text-center text-xs">No social accounts yet.</p>}
		</div>
	);
}
