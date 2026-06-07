import { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
	DollarSign,
	Package,
	ShoppingBag,
	TrendingUp,
	Truck,
	Boxes,
	ClipboardList,
	LayoutDashboard,
} from "lucide-react";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableHeader,
	TableBody,
	TableRow,
	TableHead,
	TableCell,
} from "@/components/ui/table";
import { formatPrice } from "@/lib/utils";
import {
	useAdminOrders,
	useUpdateOrderStatus,
	useSalesReport,
	useSalesReportDaily,
	useInventory,
	useUpdateStock,
	useShipments,
	useCreateShipment,
	useUpdateShipmentStatus,
} from "@/data/queries";
import { useAuth } from "@/context/auth";

type Tab = "dashboard" | "orders" | "inventory" | "shipments";

const STATUS_VARIANT: Record<
	string,
	"default" | "secondary" | "destructive" | "outline"
> = {
	pending: "outline",
	paid: "secondary",
	shipped: "default",
	cancelled: "destructive",
};

const SHIPMENT_STATUS_VARIANT: Record<
	string,
	"default" | "secondary" | "destructive" | "outline"
> = {
	processing: "outline",
	dispatched: "secondary",
	delivered: "default",
	failed: "destructive",
};

function AdminDashboard() {
	const [from, setFrom] = useState("");
	const [to, setTo] = useState("");
	const { data: report, isLoading: reportLoading } = useSalesReport(
		from || undefined,
		to || undefined,
	);
	const { data: daily, isLoading: dailyLoading } = useSalesReportDaily(
		from || undefined,
		to || undefined,
	);
	const { data: orders = [] } = useAdminOrders();

	const recentOrders = orders.slice(0, 5);

	if (reportLoading && dailyLoading) {
		return <div className="text-neutral-500">Loading sales data...</div>;
	}

	return (
		<>
			<div className="flex items-center gap-3 mb-6">
				<Input
					type="date"
					value={from}
					onChange={(e) => setFrom(e.target.value)}
					placeholder="From"
					className="w-40"
				/>
				<span className="text-neutral-400">to</span>
				<Input
					type="date"
					value={to}
					onChange={(e) => setTo(e.target.value)}
					placeholder="To"
					className="w-40"
				/>
				{(from || to) && (
					<Button
						variant="ghost"
						size="sm"
						onClick={() => {
							setFrom("");
							setTo("");
						}}
					>
						Clear
					</Button>
				)}
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
				<Card>
					<CardContent className="pt-6">
						<div className="flex items-center gap-3">
							<div className="rounded-md bg-neutral-100 p-2">
								<DollarSign className="h-5 w-5 text-neutral-900" />
							</div>
							<div>
								<p className="text-sm text-neutral-500">Revenue</p>
								<p className="text-2xl font-bold">
									{formatPrice(report?.totalRevenue ?? 0)}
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
								<p className="text-sm text-neutral-500">Orders</p>
								<p className="text-2xl font-bold">
									{(report?.totalOrders ?? 0).toLocaleString()}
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
									{(report?.totalBooksSold ?? 0).toLocaleString()}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="pt-6">
						<div className="flex items-center gap-3">
							<div className="rounded-md bg-neutral-100 p-2">
								<TrendingUp className="h-5 w-5 text-neutral-900" />
							</div>
							<div>
								<p className="text-sm text-neutral-500">Avg Order Value</p>
								<p className="text-2xl font-bold">
									{report?.totalOrders ?
										formatPrice(report.totalRevenue / report.totalOrders)
									:	formatPrice(0)}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{daily && daily.length > 0 && (
				<Card className="mb-8">
					<CardHeader>
						<CardTitle>Daily Breakdown</CardTitle>
						<CardDescription>
							Revenue by day for paid/shipped orders
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Date</TableHead>
									<TableHead className="text-right">Orders</TableHead>
									<TableHead className="text-right">Revenue</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{daily.map((d) => (
									<TableRow key={d.date}>
										<TableCell>{d.date}</TableCell>
										<TableCell className="text-right">{d.orders}</TableCell>
										<TableCell className="text-right">
											{formatPrice(d.revenue)}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}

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
		</>
	);
}

function OrdersTab() {
	const { data: orders = [], isLoading } = useAdminOrders();
	const updateStatus = useUpdateOrderStatus();
	const createShipment = useCreateShipment();

	if (isLoading)
		return <div className="text-neutral-500">Loading orders...</div>;

	const handleStatusChange = (orderId: number, status: string) => {
		updateStatus.mutate({ orderId, status });
	};

	const handleShip = (orderId: number) => {
		createShipment.mutate(orderId);
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>Orders</CardTitle>
				<CardDescription>{orders.length} total orders</CardDescription>
			</CardHeader>
			<CardContent>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>ID</TableHead>
							<TableHead>Status</TableHead>
							<TableHead>Total</TableHead>
							<TableHead>Items</TableHead>
							<TableHead>Date</TableHead>
							<TableHead>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{orders.map((order) => (
							<TableRow key={order.id}>
								<TableCell className="font-medium">#{order.id}</TableCell>
								<TableCell>
									<Badge variant={STATUS_VARIANT[order.status] ?? "outline"}>
										{order.status}
									</Badge>
								</TableCell>
								<TableCell>{formatPrice(order.total)}</TableCell>
								<TableCell>{order.items.length}</TableCell>
								<TableCell className="text-neutral-500">
									{new Date(order.createdAt).toLocaleDateString()}
								</TableCell>
								<TableCell>
									<div className="flex gap-1">
										{order.status === "pending" && (
											<>
												<Button
													size="sm"
													variant="outline"
													onClick={() => handleStatusChange(order.id, "paid")}
													disabled={updateStatus.isPending}
												>
													Mark Paid
												</Button>
												<Button
													size="sm"
													variant="destructive"
													onClick={() =>
														handleStatusChange(order.id, "cancelled")
													}
													disabled={updateStatus.isPending}
												>
													Cancel
												</Button>
											</>
										)}
										{order.status === "paid" && (
											<Button
												size="sm"
												variant="default"
												onClick={() => handleShip(order.id)}
												disabled={createShipment.isPending}
											>
												Ship
											</Button>
										)}
									</div>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}

function InventoryTab() {
	const { data: inventory = [], isLoading } = useInventory();
	const updateStock = useUpdateStock();
	const [editingId, setEditingId] = useState<number | null>(null);
	const [editQty, setEditQty] = useState("");

	if (isLoading)
		return <div className="text-neutral-500">Loading inventory...</div>;

	const handleSave = (bookId: number) => {
		const qty = parseInt(editQty, 10);
		if (!isNaN(qty)) {
			updateStock.mutate(
				{ bookId, qty },
				{ onSuccess: () => setEditingId(null) },
			);
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>Inventory</CardTitle>
				<CardDescription>{inventory.length} books in inventory</CardDescription>
			</CardHeader>
			<CardContent>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>ID</TableHead>
							<TableHead>Title</TableHead>
							<TableHead>Author</TableHead>
							<TableHead>Price</TableHead>
							<TableHead className="text-right">Stock</TableHead>
							<TableHead>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{inventory.map((item) => (
							<TableRow key={item.id}>
								<TableCell className="font-medium">#{item.id}</TableCell>
								<TableCell>{item.title}</TableCell>
								<TableCell className="text-neutral-500">
									{item.author}
								</TableCell>
								<TableCell>{formatPrice(item.price)}</TableCell>
								<TableCell className="text-right">
									{editingId === item.id ?
										<Input
											type="number"
											value={editQty}
											onChange={(e) => setEditQty(e.target.value)}
											className="w-20 text-right"
											min={0}
										/>
									:	<Badge
											variant={
												item.stock === 0 ? "destructive"
												: item.stock < 5 ?
													"outline"
												:	"secondary"
											}
										>
											{item.stock}
										</Badge>
									}
								</TableCell>
								<TableCell>
									{editingId === item.id ?
										<div className="flex gap-1">
											<Button
												size="sm"
												onClick={() => handleSave(item.id)}
												disabled={updateStock.isPending}
											>
												Save
											</Button>
											<Button
												size="sm"
												variant="ghost"
												onClick={() => setEditingId(null)}
											>
												Cancel
											</Button>
										</div>
									:	<Button
											size="sm"
											variant="outline"
											onClick={() => {
												setEditingId(item.id);
												setEditQty(String(item.stock));
											}}
										>
											Edit
										</Button>
									}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}

function ShipmentsTab() {
	const { data: shipments = [], isLoading } = useShipments();
	const updateStatus = useUpdateShipmentStatus();

	if (isLoading)
		return <div className="text-neutral-500">Loading shipments...</div>;

	const handleStatusChange = (id: number, status: string) => {
		updateStatus.mutate({ id, status });
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>Shipments</CardTitle>
				<CardDescription>{shipments.length} shipments</CardDescription>
			</CardHeader>
			<CardContent>
				{shipments.length === 0 && (
					<p className="text-neutral-500 text-sm">
						No shipments yet. Ship paid orders from the Orders tab.
					</p>
				)}
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>ID</TableHead>
							<TableHead>Order</TableHead>
							<TableHead>Status</TableHead>
							<TableHead>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{shipments.map((s) => (
							<TableRow key={s.id}>
								<TableCell className="font-medium">#{s.id}</TableCell>
								<TableCell>Order #{s.orderId}</TableCell>
								<TableCell>
									<Badge
										variant={SHIPMENT_STATUS_VARIANT[s.status] ?? "outline"}
									>
										{s.status}
									</Badge>
								</TableCell>
								<TableCell>
									{s.status === "processing" && (
										<Button
											size="sm"
											variant="outline"
											onClick={() => handleStatusChange(s.id, "dispatched")}
											disabled={updateStatus.isPending}
										>
											Dispatch
										</Button>
									)}
									{s.status === "dispatched" && (
										<Button
											size="sm"
											variant="default"
											onClick={() => handleStatusChange(s.id, "delivered")}
											disabled={updateStatus.isPending}
										>
											Mark Delivered
										</Button>
									)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}

const TABS: { key: Tab; label: string; icon: typeof LayoutDashboard }[] = [
	{ key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
	{ key: "orders", label: "Orders", icon: ClipboardList },
	{ key: "inventory", label: "Inventory", icon: Boxes },
	{ key: "shipments", label: "Shipments", icon: Truck },
];

function AdminPage() {
	const [activeTab, setActiveTab] = useState<Tab>("dashboard");

	return (
		<div>
			<div className="mb-8">
				<h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
				<p className="text-neutral-500 mt-1">
					Store performance and management
				</p>
			</div>

			<div className="flex gap-2 mb-6 border-b border-neutral-200 pb-2">
				{TABS.map(({ key, label, icon: Icon }) => (
					<button
						key={key}
						onClick={() => setActiveTab(key)}
						className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-md transition-colors ${
							activeTab === key ?
								"bg-neutral-100 text-neutral-900 border-b-2 border-neutral-900"
							:	"text-neutral-500 hover:text-neutral-700"
						}`}
					>
						<Icon className="h-4 w-4" />
						{label}
					</button>
				))}
			</div>

			{activeTab === "dashboard" && <AdminDashboard />}
			{activeTab === "orders" && <OrdersTab />}
			{activeTab === "inventory" && <InventoryTab />}
			{activeTab === "shipments" && <ShipmentsTab />}
		</div>
	);
}

function AdminGuard() {
	const { user } = useAuth();
	const navigate = useNavigate();

	useEffect(() => {
		if (!user || user.role !== "admin") {
			navigate({ to: "/" });
		}
	}, [user, navigate]);

	if (!user || user.role !== "admin") return null;

	return <AdminPage />;
}

export const Route = createFileRoute("/admin")({
	component: AdminGuard,
});
