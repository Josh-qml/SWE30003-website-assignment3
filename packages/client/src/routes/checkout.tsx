import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { BookOpen, CreditCard, MapPin } from "lucide-react";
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
import { checkoutSchema } from "@/lib/validations";

function CheckoutPage() {
	const { user, isCheckingSession } = useAuth();
	const { items, total, itemCount, clear } = useCart();
	const submitOrderMutation = useSubmitOrder();
	const navigate = useNavigate();

	if (isCheckingSession) {
		return <div className="text-center py-20 text-neutral-500">Loading...</div>;
	}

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

	const form = useForm({
		defaultValues: {
			address: user.address || "",
		},
		validators: {
			onChange: checkoutSchema,
		},
		onSubmit: async ({ value }) => {
			const result = await submitOrderMutation.mutateAsync(value.address);
			clear();
			navigate({
				to: "/receipt",
				search: { orderId: String(result.id) },
			});
		},
	});

	return (
		<div>
			<h1 className="text-3xl font-bold tracking-tight mb-6">Checkout</h1>
			<div className="grid lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2 space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<MapPin className="h-5 w-5" />
								Shipping Address
							</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-sm text-neutral-500">Delivering to</p>
							<p className="font-medium mt-1">{user.name}</p>
							<form
								id="checkout-form"
								onSubmit={(e) => {
									e.preventDefault();
									form.handleSubmit();
								}}
								className="space-y-4 mt-3"
							>
								<form.Field name="address">
									{(field) => (
										<div className="space-y-2">
											<label htmlFor="address" className="text-sm font-medium">
												Address
											</label>
											<Input
												id="address"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												placeholder="123 Main St, City, State"
											/>
											{field.state.meta.errors[0] && (
												<p className="text-sm text-red-600">
													{field.state.meta.errors[0]?.message}
												</p>
											)}
										</div>
									)}
								</form.Field>
							</form>
						</CardContent>
					</Card>
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<CreditCard className="h-5 w-5" />
								Payment Details
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<label htmlFor="cardName" className="text-sm font-medium">
									Name on card
								</label>
								<Input id="cardName" defaultValue={user.name} required />
							</div>
							<div className="space-y-2">
								<label htmlFor="cardNumber" className="text-sm font-medium">
									Card number
								</label>
								<Input
									id="cardNumber"
									placeholder="1234 5678 9012 3456"
									required
								/>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<label htmlFor="expiry" className="text-sm font-medium">
										Expiry
									</label>
									<Input id="expiry" placeholder="MM/YY" required />
								</div>
								<div className="space-y-2">
									<label htmlFor="cvc" className="text-sm font-medium">
										CVC
									</label>
									<Input id="cvc" placeholder="123" required />
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
				<div>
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
		</div>
	);
}

export const Route = createFileRoute("/checkout")({
	component: CheckoutPage,
});