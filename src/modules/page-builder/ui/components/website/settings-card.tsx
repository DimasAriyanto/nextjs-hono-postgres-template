import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export function SettingsCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
	return (
		<section className="rounded-lg border p-4 sm:p-5">
			<h2 className="text-sm font-semibold">{title}</h2>
			{description && <p className="text-muted-foreground mt-1 text-xs">{description}</p>}
			<div className="mt-4 grid gap-4">{children}</div>
		</section>
	);
}

export function SwitchRow({ id, label, checked, onChange, disabled }: { id: string; label: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
	return (
		<div className="flex items-center justify-between gap-4">
			<Label htmlFor={id}>{label}</Label>
			<Switch id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} />
		</div>
	);
}
