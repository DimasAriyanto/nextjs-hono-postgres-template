'use client';

import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { TEditorSettings } from './settings';

const OPTIONS: { key: keyof TEditorSettings; label: string; description: string }[] = [
	{ key: 'showGuides', label: 'Guides', description: 'Show the edges of sections, columns and elements.' },
	{ key: 'confirmDelete', label: 'Confirm deletion', description: 'Ask before anything is removed.' },
];

interface ComponentPanelProps {
	tab: string;
	onTabChange: (tab: string) => void;
	settings: TEditorSettings;
	onSettingsChange: (change: Partial<TEditorSettings>) => void;
	components: React.ReactNode;
	structure: React.ReactNode;
}

export function ComponentPanel({ tab, onTabChange, settings, onSettingsChange, components, structure }: ComponentPanelProps) {
	return (
		<div className="bg-sidebar text-sidebar-foreground ring-sidebar-border flex size-full min-h-0 flex-col overflow-hidden rounded-lg shadow-sm ring-1">
			<div className="border-sidebar-border flex h-[49px] shrink-0 items-center border-b px-4">
				<h2 className="text-sm font-semibold">Content Editor</h2>
			</div>

			<Tabs value={tab} onValueChange={onTabChange} className="flex min-h-0 flex-1 flex-col">
				<div className="border-sidebar-border flex items-center gap-2 border-b px-2 py-1.5">
					<TabsList className="grid min-w-0 flex-1 grid-cols-2">
						<TabsTrigger value="components" className="text-xs">
							Components
						</TabsTrigger>
						<TabsTrigger value="structure" className="text-xs">
							Structure
						</TabsTrigger>
					</TabsList>
					<Popover>
						<PopoverTrigger asChild>
							<Button variant="outline" size="sm" className="size-8 p-0" aria-label="Editor settings" title="Editor settings">
								<Settings className="size-4" />
							</Button>
						</PopoverTrigger>
						<PopoverContent side="right" align="start" sideOffset={8} className="grid gap-3 p-3">
							<div>
								<p className="text-sm font-medium">Editor settings</p>
								<p className="text-muted-foreground text-xs">How the workspace behaves in this browser.</p>
							</div>
							{OPTIONS.map(({ key, label, description }) => (
								<div key={key} className="flex items-center justify-between gap-3 rounded-md border p-2">
									<div>
										<Label htmlFor={`editor-${key}`}>{label}</Label>
										<p className="text-muted-foreground text-xs">{description}</p>
									</div>
									<Switch id={`editor-${key}`} checked={settings[key]} onCheckedChange={(checked) => onSettingsChange({ [key]: checked })} />
								</div>
							))}
						</PopoverContent>
					</Popover>
				</div>

				<TabsContent value="components" className="mt-0 min-h-0 flex-1 overflow-y-auto p-3">
					{components}
				</TabsContent>
				<TabsContent value="structure" className="mt-0 min-h-0 flex-1 overflow-y-auto p-3">
					{structure}
				</TabsContent>
			</Tabs>
		</div>
	);
}
