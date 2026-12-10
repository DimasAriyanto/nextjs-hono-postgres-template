'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ListTree, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DEFAULT_CONTENT_LOCALE, type TContentLocale } from '@/contracts';
import { getErrorMessage, toastMutationError } from '@/libs/toast';
import { createMenuGroupSchema, MENU_PLACEMENTS, type TMenuGroup, type TMenuPlacement } from '@/modules/page-builder/site-contracts';
import * as siteApi from '@/modules/page-builder/ui/apis/site.api';
import { useCan, useContentMutation } from '@/modules/page-builder/ui/hooks/use-content';
import { useMenuGroups } from '@/modules/page-builder/ui/hooks/use-site';
import { DeleteDialog, LocaleField } from '../shared';

export const PLACEMENT_LABELS: Record<TMenuPlacement, string> = {
	'header-main': 'Header, main menu',
	'header-secondary': 'Header, top bar',
	'footer-main': 'Footer, main menu',
	'footer-secondary': 'Footer, small links',
};

export const placementLabel = (placement: string) => PLACEMENT_LABELS[placement as TMenuPlacement] ?? placement;

function GroupForm({ group, onClose }: { group: TMenuGroup | null; onClose: () => void }) {
	const [values, setValues] = useState({
		title: group?.title ?? '',
		locale: (group?.locale ?? DEFAULT_CONTENT_LOCALE) as TContentLocale,
		placement: (group?.placement ?? 'header-main') as TMenuPlacement,
		description: group?.description ?? '',
		is_active: group?.is_active ?? true,
	});
	const [error, setError] = useState('');
	const save = useContentMutation('menus', (data: typeof values) => (group ? siteApi.updateMenuGroup(group.id, data) : siteApi.createMenuGroup(data)));
	const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => {
		setValues((prev) => ({ ...prev, [key]: value }));
		setError('');
	};

	const submit = (event: React.FormEvent) => {
		event.preventDefault();
		const parsed = createMenuGroupSchema.safeParse(values);
		if (!parsed.success) return setError(parsed.error.issues[0].message);

		save.mutate(values, {
			onSuccess: () => {
				toast.success(group ? 'Menu group updated' : 'Menu group created');
				onClose();
			},
			onError: (err) => {
				setError(getErrorMessage(err));
				toastMutationError(err);
			},
		});
	};

	return (
		<Dialog open onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg" aria-describedby={undefined}>
				<DialogHeader>
					<DialogTitle>{group ? 'Edit menu group' : 'Create menu group'}</DialogTitle>
				</DialogHeader>
				<form onSubmit={submit} noValidate className="grid gap-4">
					<div className="grid gap-2">
						<Label htmlFor="title">Name</Label>
						<Input id="title" value={values.title} onChange={(e) => set('title', e.target.value)} />
					</div>
					<LocaleField value={values.locale} onChange={(locale) => set('locale', locale)} />
					<div className="grid gap-2">
						<Label htmlFor="placement">Placement</Label>
						<Select value={values.placement} onValueChange={(placement) => set('placement', placement as TMenuPlacement)}>
							<SelectTrigger id="placement">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{MENU_PLACEMENTS.map((placement) => (
									<SelectItem key={placement} value={placement}>{PLACEMENT_LABELS[placement]}</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="grid gap-2">
						<Label htmlFor="description">Description</Label>
						<Textarea id="description" rows={3} value={values.description} onChange={(e) => set('description', e.target.value)} />
					</div>
					<div className="flex items-center justify-between gap-4">
						<Label htmlFor="is_active">Shown on the website</Label>
						<Switch id="is_active" checked={values.is_active} onCheckedChange={(checked) => set('is_active', checked)} />
					</div>
					{error && <p className="text-sm text-red-500">{error}</p>}
					<DialogFooter>
						<Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
						<Button type="submit" disabled={save.isPending}>
							{save.isPending && <Loader2 className="mr-1.5 size-4 animate-spin" />}
							{group ? 'Update' : 'Create'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

export function MenuGroupList() {
	const canManage = useCan('menu.navigation.manage');
	const [editing, setEditing] = useState<TMenuGroup | null | undefined>(undefined);
	const [deleteTarget, setDeleteTarget] = useState<TMenuGroup | null>(null);
	const { data, isLoading, isError } = useMenuGroups();
	const remove = useContentMutation('menus', (id: string) => siteApi.deleteMenuGroup(id));
	const groups = data?.data ?? [];

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: 'Menu Groups' }]}
				title="Menu Groups"
				description="The places on your website that hold a menu, one set per language."
			/>

			{canManage && (
				<div className="mb-3 flex justify-end">
					<Button size="sm" onClick={() => setEditing(null)}>
						<Plus className="mr-2 size-4" />
						Add Menu Group
					</Button>
				</div>
			)}

			{isLoading ? (
				<Skeleton className="h-48 w-full" />
			) : (
				<div className="rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Menu group</TableHead>
								<TableHead>Placement</TableHead>
								<TableHead>Language</TableHead>
								<TableHead>Items</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="w-32">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{groups.map((group) => (
								<TableRow key={group.id}>
									<TableCell>
										<p className="font-medium">{group.title}</p>
										{group.description && <p className="text-muted-foreground max-w-xs truncate text-xs">{group.description}</p>}
									</TableCell>
									<TableCell>{placementLabel(group.placement)}</TableCell>
									<TableCell className="uppercase">{group.locale}</TableCell>
									<TableCell>{group.items.length}</TableCell>
									<TableCell>
										<Badge variant={group.is_active ? 'secondary' : 'outline'}>{group.is_active ? 'Active' : 'Inactive'}</Badge>
									</TableCell>
									<TableCell>
										<div className="flex gap-1">
											<Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild title="Arrange items" aria-label={`Arrange ${group.title}`}>
												<Link href={`/gundala-admin/d/menu-builder?group=${group.id}`}>
													<ListTree className="size-4" />
												</Link>
											</Button>
											{canManage && (
												<>
													<Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setEditing(group)} aria-label={`Edit ${group.title}`}>
														<Pencil className="size-4" />
													</Button>
													<Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500" onClick={() => setDeleteTarget(group)} aria-label={`Delete ${group.title}`}>
														<Trash2 className="size-4" />
													</Button>
												</>
											)}
										</div>
									</TableCell>
								</TableRow>
							))}
							{groups.length === 0 && (
								<TableRow>
									<TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
										{isError ? 'The menus could not be loaded.' : 'No menu groups yet. The website shows its built-in links.'}
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
			)}

			{editing !== undefined && <GroupForm group={editing} onClose={() => setEditing(undefined)} />}

			<DeleteDialog
				title="Delete menu group"
				target={deleteTarget?.title ?? null}
				description="the menu and all its items are removed. This cannot be undone."
				busy={remove.isPending}
				onClose={() => setDeleteTarget(null)}
				onConfirm={() =>
					deleteTarget &&
					remove.mutate(deleteTarget.id, {
						onSuccess: () => {
							toast.success('Menu group deleted');
							setDeleteTarget(null);
						},
						onError: toastMutationError,
					})
				}
			/>
		</>
	);
}
