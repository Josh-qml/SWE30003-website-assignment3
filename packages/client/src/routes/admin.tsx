import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
	DollarSign,
	Package,
	ShoppingBag,
	TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/data/api";
import { formatPrice } from "@/lib/utils";

function AdminPage() {
	const { data: orders = [] } = useQuery({
		queryKey: ["admin-orders"],
		queryFn: () => api.admin.listOrders(),
	});

	const recentOrders = orders.slice(0, 5);
	const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
	const totalBooksSold = orders.reduce(
		(sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
		0,
	);

	return (
		<div>
			<div className="mb-8">
				<h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
				<p className="text-neutral-500 mt-1">Store performance overview</p>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
				<Card>
					<CardContent className="pt-6">
						<div className="flex items-center gap-3">
							<div className="rounded-md bg-neutral-100 p-2">
								<DollarSign className="h-5 w-5 text-neutral-900" />
							</div>
							<div>
								<p className="text-sm text-neutral-500">Total Revenue</p>
								<p className="text-2xl font-bold">
									{formatPrice(totalRevenue)}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="pt-6">
						<div className="flex items-center gap-3">
							<div className="rounded-md bg-neutral-100 p-2">
								<ShoppingBag className="h-5 w-5 text-neutral-900" />
							</div>
							<div>
								<p className="text-sm text-neutral-500">Total Orders</p>
								<p className="text-2xl font-bold">
									{orders.length.toLocaleString()}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="pt-6">
						<div className="flex items-center gap-3">
							<div className="rounded-md bg-neutral-100 p-2">
								<Package className="h-5 w-5 text-neutral-900" />
							</div>
							<div>
								<p className="text-sm text-neutral-500">Books Sold</p>
								<p className="text-2xl font-bold">
									{totalBooksSold.toLocaleString()}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			<div className="grid lg:grid-cols-1 gap-6">
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<TrendingUp className="h-5 w-5" />
							Recent Orders
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3">
						{recentOrders.length === 0 && (
							<p className="text-neutral-500 text-sm">No orders yet.</p>
						)}
						{recentOrders.map((order) => (
							<div
								key={order.id}
								className="flex items-center justify-between text-sm"
							>
								<div className="min-w-0">
									<p className="font-medium truncate">Order #{order.id}</p>
									<p className="text-neutral-500">{order.status}</p>
								</div>
								<div className="text-right shrink-0 ml-4">
									<p className="font-medium">{formatPrice(order.total)}</p>
									<p className="text-neutral-500">
										{order.items.length} item{order.items.length !== 1 ? "s" : ""}
									</p>
								</div>
							</div>
						))}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

export const Route = createFileRoute("/admin")({
	component: AdminPage,
});