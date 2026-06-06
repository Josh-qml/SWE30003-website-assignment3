import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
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
import { useBooks, useSubmitOrder } from "@/data/queries";
import { formatPrice } from "@/lib/utils";
import { ReceiptState } from "@/types";

function CheckoutPage() {
	const { items, clear, itemCount } = useCart();
	const { data: books = [] } = useBooks();
	const submitOrderMutation = useSubmitOrder();
	const navigate = useNavigate();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");

	const bookMap = new Map(books.map((b) => [b.id, b]));
	const cartBooks = items
		.map((item) => {
			const book = bookMap.get(item.bookId);
			return book ? { book, quantity: item.quantity } : null;
		})
		.filter(
			(x): x is { book: (typeof books)[number]; quantity: number } =>
				x !== null,
		);

	const subtotalCents = cartBooks.reduce(
		(sum, { book, quantity }) => sum + book.priceCents * quantity,
		0,
	);
	const taxCents = Math.round(subtotalCents * 0.08);
	const totalCents = subtotalCents + taxCents;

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
		if (!name.trim() || !email.trim()) return;

		const result = await submitOrderMutation.mutateAsync({
			items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
			customerInfo: { name: name.trim(), email: email.trim() },
		});
		const orderItems = cartBooks.map(({ book, quantity }) => ({
			bookId: book.id,
			title: book.title,
			author: book.author,
			priceCents: book.priceCents,
			quantity,
		}));
		clear();
		navigate({
			to: "/receipt",
			state: {
				receipt: {
					orderId: result.orderId,
					items: orderItems,
					subtotalCents,
					taxCents,
					totalCents: result.totalCents,
				} satisfies ReceiptState,
			},
		});
	}

	return (
		<div>
			<h1 className="text-3xl font-bold tracking-tight mb-6">Checkout</h1>
			<div className="grid lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2">
					<Card>
						<CardHeader>
							<CardTitle>Customer Information</CardTitle>
						</CardHeader>
						<CardContent>
							<form
								id="checkout-form"
								onSubmit={handleSubmit}
								className="space-y-4"
							>
								<div className="space-y-2">
									<label htmlFor="name" className="text-sm font-medium">
										Name
									</label>
									<Input
										id="name"
										value={name}
										onChange={(e) => setName(e.target.value)}
										placeholder="Your name"
										required
									/>
								</div>
								<div className="space-y-2">
									<label htmlFor="email" className="text-sm font-medium">
										Email
									</label>
									<Input
										id="email"
										type="email"
										value={email}
										onChange={(e) => setEmail(e.target.value)}
										placeholder="you@example.com"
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
						{cartBooks.map(({ book, quantity }) => (
							<div key={book.id} className="flex justify-between text-sm">
								<span className="line-clamp-1 flex-1 mr-2">
									{book.title} x{quantity}
								</span>
								<span className="shrink-0">
									{formatPrice(book.priceCents * quantity)}
								</span>
							</div>
						))}
						<Separator />
						<div className="flex justify-between text-sm">
							<span>Subtotal</span>
							<span>{formatPrice(subtotalCents)}</span>
						</div>
						<div className="flex justify-between text-sm">
							<span>Tax (8%)</span>
							<span>{formatPrice(taxCents)}</span>
						</div>
						<Separator />
						<div className="flex justify-between font-semibold">
							<span>Total</span>
							<span>{formatPrice(totalCents)}</span>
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
