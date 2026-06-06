import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { useBook } from "@/data/queries";
import { formatPrice } from "@/lib/utils";

function BookDetailPage() {
	const { id } = Route.useParams();
	const { data: book, isLoading } = useBook(id);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-20">
				<BookOpen className="h-8 w-8 animate-pulse text-neutral-500" />
			</div>
		);
	}

	if (!book) {
		return (
			<div className="text-center py-20">
				<h2 className="text-xl font-semibold">Book not found</h2>
				<Link
					to="/"
					className="text-sm text-neutral-500 hover:underline mt-2 block"
				>
					Back to catalog
				</Link>
			</div>
		);
	}

	return (
		<div>
			<Link
				to="/"
				className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 mb-6"
			>
				<ArrowLeft className="h-4 w-4" />
				Back to catalog
			</Link>
			<div className="grid md:grid-cols-2 gap-8">
				<img
					src={book.coverImageUrl}
					alt={book.title}
					className="w-full max-w-md mx-auto rounded-lg object-cover aspect-2/3"
				/>
				<Card>
					<CardHeader>
						<Badge variant="secondary" className="w-fit mb-2">
							{book.genre}
						</Badge>
						<CardTitle className="text-2xl">{book.title}</CardTitle>
						<p className="text-neutral-500">by {book.author}</p>
					</CardHeader>
					<CardContent className="space-y-4">
						<p>{book.description}</p>
						<Separator />
						<div className="grid grid-cols-2 gap-2 text-sm">
							<span className="text-neutral-500">ISBN</span>
							<span>{book.isbn}</span>
							<span className="text-neutral-500">Availability</span>
							<span>
								{book.inStock > 0 ? `${book.inStock} in stock` : "Out of stock"}
							</span>
						</div>
						<Separator />
						<p className="text-3xl font-bold">{formatPrice(book.priceCents)}</p>
					</CardContent>
					<CardFooter>
						<AddToCartButton
							bookId={book.id}
							bookTitle={book.title}
							inStock={book.inStock}
							size="lg"
							className="w-full"
						/>
					</CardFooter>
				</Card>
			</div>
		</div>
	);
}

export const Route = createFileRoute("/books/$id")({
	component: BookDetailPage,
});
