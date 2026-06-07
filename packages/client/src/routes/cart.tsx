import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/cart";
import { useAuth } from "@/context/auth";
import { BookCover } from "@/components/book-cover";
import { formatPrice } from "@/lib/utils";

function CartPage() {
	const { user, isCheckingSession } = useAuth();
	const { items, total, removeItem, updateQuantity, itemCount } = useCart();

	if (isCheckingSession) {
		return <div className="text-center py-20 text-neutral-500">Loading...</div>;
	}

	if (!user) {
		return <Navigate to="/login" />;
	}

	if (itemCount === 0) {
		return (
			<div className="text-center py-20">
				<ShoppingBag className="mx-auto h-12 w-12 text-neutral-500 mb-4" />
				<h2 className="text-xl font-semibold">Your cart is empty</h2>
				<p className="text-neutral-500 mt-1">
					Browse the catalog to find books you love
				</p>
				<Link to="/">
					<Button className="mt-4">Browse Catalog</Button>
				</Link>
			</div>
		);
	}

	return (
		<div>
			<h1 className="text-3xl font-bold tracking-tight mb-6">Shopping Cart</h1>
			<div className="grid lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2 space-y-4">
					{items.map((item) => (
						<Card key={item.bookId}>
							<CardContent className="flex gap-4 p-4">
								<BookCover
									isbn={item.isbn}
									alt={item.title}
									size="S"
									className="w-16 h-24 rounded shrink-0"
								/>
								<div className="flex-1 min-w-0">
									<Link
										to="/books/$id"
										params={{ id: String(item.bookId) }}
										className="font-semibold hover:underline line-clamp-1"
									>
										{item.title}
									</Link>
									<p className="text-sm text-neutral-500">{item.author}</p>
									<p className="font-semibold mt-1">
										{formatPrice(item.price)}
									</p>
									<div className="flex items-center gap-2 mt-2">
										<Button
											variant="outline"
											size="icon"
											className="h-7 w-7"
											onClick={() =>
												updateQuantity(item.bookId, item.quantity - 1)
											}
											disabled={item.quantity <= 1}
										>
											<Minus className="h-3 w-3" />
										</Button>
										<span className="w-8 text-center text-sm">
											{item.quantity}
										</span>
										<Button
											variant="outline"
											size="icon"
											className="h-7 w-7"
											onClick={() =>
												updateQuantity(item.bookId, item.quantity + 1)
											}
											disabled={item.quantity >= item.stock}
										>
											<Plus className="h-3 w-3" />
										</Button>
										<Button
											variant="ghost"
											size="icon"
											className="h-7 w-7 ml-auto text-red-600"
											onClick={() => removeItem(item.bookId)}
										>
											<Trash2 className="h-3 w-3" />
										</Button>
									</div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
				<Card className="h-fit">
					<CardHeader>
						<CardTitle>Order Summary</CardTitle>
					</CardHeader>
					<CardContent className="space-y-2">
						<div className="flex justify-between text-sm">
							<span>Subtotal</span>
							<span>{formatPrice(total)}</span>
						</div>
						<div className="flex justify-between text-sm">
							<span>Shipping</span>
							<span>Free</span>
						</div>
						<Separator />
						<div className="flex justify-between font-semibold">
							<span>Total</span>
							<span>{formatPrice(total)}</span>
						</div>
					</CardContent>
					<CardFooter>
						<Link to="/checkout" className="w-full">
							<Button className="w-full" size="lg">
								Proceed to Checkout
							</Button>
						</Link>
					</CardFooter>
				</Card>
			</div>
		</div>
	);
}

export const Route = createFileRoute("/cart")({
	component: CartPage,
});
