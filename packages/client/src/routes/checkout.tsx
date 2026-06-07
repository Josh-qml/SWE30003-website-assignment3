import { useState } from "react";
import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/cart";
import { useAuth } from "@/context/auth";
import { useSubmitOrder } from "@/data/queries";
import { formatPrice } from "@/lib/utils";

function CheckoutPage() {
	const { user } = useAuth();
	const { items, total, itemCount, clear } = useCart();
	const submitOrderMutation = useSubmitOrder();
	const navigate = useNavigate();
	const [address, setAddress] = useState("");

	if (!user) {
		return <Navigate to="/login" />;
	}

	if (itemCount === 0) {
		return (
			<div className="text-center py-20">
				<h2 className="text-xl font-semibold">Your cart is empty</h2>
				<p className="text-neutral-500 mt-1">
					Add some books before checking out
				</p>
			</div>
		);
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (!address.trim()) return;

		const result = await submitOrderMutation.mutateAsync(address.trim());
		clear();
		navigate({
			to: "/receipt",
			search: { orderId: String(result.id) },
		});
	}

	return (
		<div>
			<h1 className="text-3xl font-bold tracking-tight mb-6">Checkout</h1>
			<div className="grid lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2">
					<Card>
						<CardHeader>
							<CardTitle>Shipping Address</CardTitle>
						</CardHeader>
						<CardContent>
							<form
								id="checkout-form"
								onSubmit={handleSubmit}
								className="space-y-4"
							>
								<div className="space-y-2">
									<label htmlFor="address" className="text-sm font-medium">
										Delivery Address
									</label>
									<Input
										id="address"
										value={address}
										onChange={(e) => setAddress(e.target.value)}
										placeholder="123 Main St, City, State"
										required
									/>
								</div>
							</form>
						</CardContent>
					</Card>
				</div>
				<Card className="h-fit">
					<CardHeader>
						<CardTitle>Order Summary</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3">
						{items.map((item) => (
							<div key={item.bookId} className="flex justify-between text-sm">
								<span className="line-clamp-1 flex-1 mr-2">
									{item.title} x{item.quantity}
								</span>
								<span className="shrink-0">
									{formatPrice(item.price * item.quantity)}
								</span>
							</div>
						))}
						<Separator />
						<div className="flex justify-between font-semibold">
							<span>Total</span>
							<span>{formatPrice(total)}</span>
						</div>
					</CardContent>
					<CardFooter>
						<Button
							type="submit"
							form="checkout-form"
							className="w-full"
							size="lg"
							disabled={submitOrderMutation.isPending}
						>
							{submitOrderMutation.isPending ?
								<>
									<BookOpen className="h-4 w-4 animate-spin" /> Processing...
								</>
							:	"Place Order"}
						</Button>
					</CardFooter>
				</Card>
			</div>
		</div>
	);
}

export const Route = createFileRoute("/checkout")({
	component: CheckoutPage,
});