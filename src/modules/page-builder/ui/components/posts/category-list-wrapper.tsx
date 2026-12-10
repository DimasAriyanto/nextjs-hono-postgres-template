'use client';

import { useState } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { slugify } from '@/libs/string';
import { getErrorMessage, toastMutationError } from '@/libs/toast';
import { createCategorySchema, type TCategory } from '@/modules/page-builder/contracts';
import * as contentApi from '@/modules/page-builder/ui/apis/content.api';
import { useCan, useCategories, useContentMutation } from '@/modules/page-builder/ui/hooks/use-content';
import { DeleteDialog, LocaleField } from '../shared';

const NONE = 'none';

/** Children follow their parent, indented one step further */
function asTree(categories: TCategory[]) {
	const ids = new Set(categories.map((item) => item.id));
	const rows: (TCategory & { depth: number })[] = [];
	const add = (parent: string | null, depth: number) => {
		for (const item of categories) {
			// A child whose parent is filtered out is listed at the top
			const parentId = item.parent_id && ids.has(item.parent_id) ? item.parent_id : null;
			if (parentId !== parent) continue;
			rows.push({ ...item, depth });
			add(item.id, depth + 1);
		}
	};
	add(null, 0);

	return rows;
}

function CategoryForm({ category, categories, onClose }: { category: TCategory | null; categories: TCategory[]; onClose: () => void }) {
	const [values, setValues] = useState({
		name: category?.name ?? '',
		slug: category?.slug ?? '',
		locale: (category?.locale ?? DEFAULT_CONTENT_LOCALE) as TContentLocale,
		parent_id: category?.parent_id ?? null,
		description: category?.description ?? '',
		is_active: category?.is_active ?? true,
	});
	const [error, setError] = useState('');
	const save = useContentMutation('post-categories', (data: typeof values) =>
		category ? contentApi.updateCategory(category.id, data) : contentApi.createCategory(data),
	);
	const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => {
		setValues((prev) => ({ ...prev, [key]: value }));
		setError('');
	};

	const submit = (event: React.FormEvent) => {
		event.preventDefault();
		const parsed = createCategorySchema.safeParse(values);
		if (!parsed.success) return setError(parsed.error.issues[0].message);

		save.mutate(values, {
			onSuccess: () => {
				toast.success(category ? 'Category updated' : 'Category created');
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
					<DialogTitle>{category ? 'Edit category' : 'Create category'}</DialogTitle>
				</DialogHeader>
				<form onSubmit={submit} noValidate className="grid gap-4">
					<LocaleField value={values.locale} onChange={(locale) => setValues((prev) => ({ ...prev, locale, parent_id: null }))} />
					<div className="grid gap-2">
						<Label htmlFor="parent">Parent</Label>
						<Select value={values.parent_id ?? NONE} onValueChange={(id) => set('parent_id', id === NONE ? null : id)}>
							<SelectTrigger id="parent">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value={NONE}>None</SelectItem>
								{categories
									.filter((item) => item.locale === values.locale && item.id !== category?.id)
									.map((item) => (
										<SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
									))}
							</SelectContent>
						</Select>
					</div>
					<div className="grid gap-2">
						<Label htmlFor="name">Name</Label>
						<Input id="name" value={values.name} onChange={(e) => set('name', e.target.value)} />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="slug">Address</Label>
						<Input id="slug" value={values.slug} placeholder={slugify(values.name) || 'made-from-the-name'} onChange={(e) => set('slug', e.target.value)} />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="description">Description</Label>
						<Textarea id="description" rows={3} value={values.description} onChange={(e) => set('description', e.target.value)} />
					</div>
					<div className="flex items-center justify-between gap-4">
						<div>
							<Label htmlFor="is_active">Active</Label>
							<p className="text-muted-foreground text-xs">An inactive category is not offered for new posts.</p>
						</div>
						<Switch id="is_active" checked={values.is_active} onCheckedChange={(checked) => set('is_active', checked)} />
					</div>
					{error && <p className="text-sm text-red-500">{error}</p>}
					<DialogFooter>
						<Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
						<Button type="submit" disabled={save.isPending}>
							{save.isPending && <Loader2 className="mr-1.5 size-4 animate-spin" />}
							{category ? 'Update' : 'Create'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

export function CategoryListWrapper() {
	const canManage = useCan('menu.post.manage');
	const [search, setSearch] = useState('');
	const [editing, setEditing] = useState<TCategory | null | undefined>(undefined);
	const [deleteTarget, setDeleteTarget] = useState<TCategory | null>(null);
	const { data, isLoading, isError } = useCategories();
	const remove = useContentMutation('post-categories', (id: string) => contentApi.deleteCategory(id));

	const all = data?.data ?? [];
	const keyword = search.trim().toLowerCase();
	const rows = asTree(keyword ? all.filter((item) => `${item.name} ${item.slug}`.toLowerCase().includes(keyword)) : all);

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: 'Categories' }]}
				title="Categories"
				description="Group your posts, with subcategories and one set per language."
			/>

			<div className="mb-3 flex flex-wrap items-center gap-2">
				<Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories" aria-label="Search categories" className="max-w-xs" />
				{canManage && (
					<Button size="sm" className="ml-auto" onClick={() => setEditing(null)}>
						<Plus className="mr-2 size-4" />
						Add Category
					</Button>
				)}
			</div>

			{isLoading ? (
				<Skeleton className="h-48 w-full" />
			) : (
				<div className="rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Category</TableHead>
								<TableHead>Language</TableHead>
								<TableHead>Posts</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="w-24">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{rows.map((item) => (
								<TableRow key={item.id}>
									<TableCell>
										<div style={{ paddingLeft: item.depth * 20 }}>
											<p className="font-medium">{item.name}</p>
											<p className="text-muted-foreground text-xs">{item.slug}</p>
										</div>
									</TableCell>
									<TableCell className="uppercase">{item.locale}</TableCell>
									<TableCell>{item.post_count}</TableCell>
									<TableCell>
										<Badge variant={item.is_active ? 'secondary' : 'outline'}>{item.is_active ? 'Active' : 'Inactive'}</Badge>
									</TableCell>
									<TableCell>
										{canManage && (
											<div className="flex gap-1">
												<Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setEditing(item)} aria-label={`Edit ${item.name}`}>
													<Pencil className="size-4" />
												</Button>
												<Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500" onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.name}`}>
													<Trash2 className="size-4" />
												</Button>
											</div>
										)}
									</TableCell>
								</TableRow>
							))}
							{rows.length === 0 && (
								<TableRow>
									<TableCell colSpan={5} className="text-muted-foreground h-24 text-center">
										{isError ? 'The categories could not be loaded.' : 'No categories yet.'}
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
			)}

			{editing !== undefined && <CategoryForm category={editing} categories={all} onClose={() => setEditing(undefined)} />}

			<DeleteDialog
				title="Delete category"
				target={deleteTarget?.name ?? null}
				description="its posts and subcategories stay, without this category."
				busy={remove.isPending}
				onClose={() => setDeleteTarget(null)}
				onConfirm={() =>
					deleteTarget &&
					remove.mutate(deleteTarget.id, {
						onSuccess: () => {
							toast.success('Category deleted');
							setDeleteTarget(null);
						},
						onError: toastMutationError,
					})
				}
			/>
		</>
	);
}
