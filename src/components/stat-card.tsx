import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface StatCardProps {
	icon: React.ElementType;
	label: string;
	value: React.ReactNode;
	/** Secondary line under the value */
	hint?: React.ReactNode;
	/** Makes the whole card a link */
	href?: string;
	isLoading?: boolean;
}

export function StatCard({ icon: Icon, label, value, hint, href, isLoading }: StatCardProps) {
	const card = (
		<Card className={href ? 'h-full transition-colors hover:bg-muted/50' : 'h-full'}>
			<CardHeader className="flex flex-row items-center justify-between pb-2">
				<CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
				<Icon className="size-4 text-muted-foreground" />
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<Skeleton className="h-8 w-16" />
				) : (
					<>
						<div className="text-2xl font-bold tabular-nums">{value}</div>
						{hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
					</>
				)}
			</CardContent>
		</Card>
	);

	return href ? <Link href={href}>{card}</Link> : card;
}
