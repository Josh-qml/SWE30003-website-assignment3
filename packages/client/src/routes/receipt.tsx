import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useReceipt } from "@/data/queries";
import { useAuth } from "@/context/auth";
import { formatPrice } from "@/lib/utils";

function ReceiptPage() {
	const { user, isCheckingSession } = useAuth();
	const { orderId } = Route.useSearch();
	const { data: receipt, isLoading, error } = useReceipt(Number(orderId));

	if (isCheckingSession) {
		return <div className="text-center py-20 text-neutral-500">Loading...</div>;
	}

	if (!user) {
		return <Navigate to="/login" />;
	}

	if (!orderId) {
		return (
			<div className="text-center py-20">
				<h2 className="text-xl font-semibold">No order found</h2>
				<Link
					to="/"
					className="text-sm text-neutral-500 hover:underline mt-2 block"
				>
					Back to catalog
				</Link>
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="text-center py-20">
				<p>Loading receipt...</p>
			</div>
		);
	}

	if (error || !receipt || !("data" in receipt)) {
		return (
			<div className="text-center py-20">
				<h2 className="text-xl font-semibold">Could not load receipt</h2>
				<p className="text-neutral-500 mt-1">
					{error?.message ?? "Unknown error"}
				</p>
				<Link
					to="/"
					className="text-sm text-neutral-500 hover:underline mt-2 block"
				>
					Back to catalog
				</Link>
			</div>
		);
	}

	const data = (
		receipt as {
			data: {
				receiptNumber: string;
				customerName: string;
				customerEmail: string;
				items: {
					title: string;
					author: string;
					quantity: number;
					price: number;
					lineTotal: number;
				}[];
				total: number;
			};
		}
	).data;

	return (
		<div className="max-w-lg mx-auto">
			<div className="text-center mb-6">
				<CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-2" />
				<h1 className="text-3xl font-bold tracking-tight">Order Confirmed!</h1>
				<p className="text-neutral-500 mt-1">Thank you for your purchase</p>
			</div>
			<Card>
				<CardHeader>
					<CardTitle className="flex justify-between">
						<span>Receipt</span>
						<span className="text-sm font-normal text-neutral-500">
							{data.receiptNumber}
						</span>
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-2">
						{data.items.map((item, i) => (
							<div key={i} className="flex justify-between text-sm">
								<div>
									<span>{item.title}</span>
									<span className="text-neutral-500"> x{item.quantity}</span>
								</div>
								<span>{formatPrice(item.lineTotal)}</span>
							</div>
						))}
					</div>
					<Separator />
					<div className="flex justify-between font-semibold text-lg">
						<span>Total</span>
						<span>{formatPrice(data.total)}</span>
					</div>
					<Link to="/">
						<Button className="w-full mt-4">Continue Shopping</Button>
					</Link>
				</CardContent>
			</Card>
		</div>
	);
}

export const Route = createFileRoute("/receipt")({
	validateSearch: (search: Record<string, unknown>) => ({
		orderId: (search.orderId as string) ?? "",
	}),
	component: ReceiptPage,
});
