'use client';

import { Images, Shield, Users } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { useAuthContext } from '@/contexts/auth-context';
import { MODULE_WIDGETS } from '@/modules/_generated/widgets';
import { useUsers } from '@/features/user/hooks/use-user';
import { useRoles } from '@/features/role/hooks/use-role';
import { useGalleries } from '@/features/gallery/hooks/use-gallery';

/** Blocks of the installed modules that the signed-in user may see */
function ModuleWidgets() {
	const { role, permissions } = useAuthContext();
	const visible = MODULE_WIDGETS.filter((widget) => role === 'admin' || (permissions ?? []).includes(widget.permission)).sort(
		(a, b) => a.order - b.order,
	);
	const stats = visible.filter((widget) => widget.size === 'stat');
	const panels = visible.filter((widget) => widget.size === 'panel');

	return (
		<>
			{stats.length > 0 && (
				<div className="grid auto-rows-min gap-4 md:grid-cols-3">
					{stats.map(({ id, Component }) => <Component key={id} />)}
				</div>
			)}
			{panels.map(({ id, Component }) => <Component key={id} />)}
		</>
	);
}

export const DashboardWrapper = () => {
	const { data: usersRes, isLoading: isUsersLoading } = useUsers({ limit: 1 });
	const { data: rolesRes, isLoading: isRolesLoading } = useRoles({ limit: 1 });
	const { data: galleriesRes, isLoading: isGalleriesLoading } = useGalleries({ limit: 1 });

	const usersTotal = usersRes?.meta?.pagination?.total ?? 0;
	const rolesTotal = rolesRes?.meta?.pagination?.total ?? 0;
	const galleriesTotal = galleriesRes?.meta?.pagination?.total ?? 0;

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard' }]}
				title="Dashboard"
			/>
			<ModuleWidgets />
			<div className="grid auto-rows-min gap-4 md:grid-cols-3">
				<StatCard icon={Users} label="Users" value={usersTotal} isLoading={isUsersLoading} />
				<StatCard icon={Shield} label="Roles" value={rolesTotal} isLoading={isRolesLoading} />
				<StatCard icon={Images} label="Gallery Images" value={galleriesTotal} isLoading={isGalleriesLoading} />
			</div>
		</>
	);
};
