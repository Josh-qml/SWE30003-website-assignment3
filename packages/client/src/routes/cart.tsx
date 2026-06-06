import { createFileRoute, Link } from "@tanstack/react-router";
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
import { useBooks } from "@/data/queries";
import { formatPrice } from "@/lib/utils";

function CartPage() {
	const { items, removeItem, updateQuantity, itemCount } = useCart();
	const { data: books = [] } = useBooks();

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
					{cartBooks.map(({ book, quantity }) => (
						<Card key={book.id}>
							<CardContent className="flex gap-4 p-4">
								<img
									src={book.coverImageUrl}
									alt={book.title}
									className="w-20 h-28 rounded object-cover shrink-0"
								/>
								<div className="flex-1 min-w-0">
									<Link
										to="/books/$id"
										params={{ id: book.id }}
										className="font-semibold hover:underline line-clamp-1"
									>
										{book.title}
									</Link>
									<p className="text-sm text-neutral-500">{book.author}</p>
									<p className="font-semibold mt-1">
										{formatPrice(book.priceCents)}
									</p>
									<div className="flex items-center gap-2 mt-2">
										<Button
											variant="outline"
											size="icon"
											className="h-7 w-7"
											onClick={() => updateQuantity(book.id, quantity - 1)}
											disabled={quantity <= 1}
										>
											<Minus className="h-3 w-3" />
										</Button>
										<span className="w-8 text-center text-sm">{quantity}</span>
										<Button
											variant="outline"
											size="icon"
											className="h-7 w-7"
											onClick={() =>
												updateQuantity(book.id, quantity + 1, book.inStock)
											}
											disabled={quantity >= book.inStock}
										>
											<Plus className="h-3 w-3" />
										</Button>
										<Button
											variant="ghost"
											size="icon"
											className="h-7 w-7 ml-auto text-red-600"
											onClick={() => removeItem(book.id)}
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
							<span>{formatPrice(subtotalCents)}</span>
						</div>
						<div className="flex justify-between text-sm">
							<span>Shipping</span>
							<span>Free</span>
						</div>
						<Separator />
						<div className="flex justify-between font-semibold">
							<span>Total</span>
							<span>{formatPrice(subtotalCents)}</span>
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
