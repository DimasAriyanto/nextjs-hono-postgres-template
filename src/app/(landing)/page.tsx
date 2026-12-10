import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAccount } from '@/libs/auth-account';
import { MODULE_HOME } from '@/modules/_generated/home';

// Depends on what is published right now, so it cannot be prerendered
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
	return (await MODULE_HOME?.())?.metadata ?? {};
}

/** Shows the home page a module provides. A fresh project has none yet and opens the admin */
export default async function Page() {
	const home = await MODULE_HOME?.();
	if (home) return home.content;

	const account = await getAccount();

	// The admin area sends users without access back here, so redirecting them would loop
	if (account.status === 200 && account.role !== 'admin' && account.permissions.length === 0) {
		return <div className="container mx-auto px-4 py-24 text-center text-muted-foreground">There is no home page yet.</div>;
	}

	redirect('/gundala-admin/d');
}
