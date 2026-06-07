import { useMemo } from "react";
import {
	createFileRoute,
	Link,
	stripSearchParams,
} from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { BookOpen, Search } from "lucide-react";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { useBooks, useCategories } from "@/data/queries";
import { BookCover } from "@/components/book-cover";
import { formatPrice } from "@/lib/utils";

const defaultValues = {
	categoryId: "" as string,
	search: "",
};

const catalogSearchSchema = z.object({
	categoryId: z.string().default(defaultValues.categoryId),
	search: z.string().default(defaultValues.search),
});

function CatalogPage() {
	const { data: books, isLoading } = useBooks();
	const { data: categories } = useCategories();
	const { categoryId, search } = Route.useSearch();
	const navigate = Route.useNavigate();

	const filtered = useMemo(() => {
		let result = books ?? [];
		if (categoryId) {
			result = result.filter((b) => String(b.categoryId) === categoryId);
		}
		if (search.trim()) {
			const q = search.toLowerCase();
			result = result.filter(
				(b) =>
					b.title.toLowerCase().includes(q) ||
					b.author.toLowerCase().includes(q),
			);
		}
		return result;
	}, [books, categoryId, search]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-20">
				<BookOpen className="h-8 w-8 animate-pulse text-neutral-500" />
			</div>
		);
	}

	return (
		<div>
			<div className="mb-8">
				<h1 className="text-3xl font-bold tracking-tight">Browse Books</h1>
				<p className="text-neutral-500 mt-1">Discover your next great read</p>
			</div>
			<div className="flex flex-wrap items-center gap-3 mb-6">
				<div className="relative flex-1 min-w-[200px] max-w-sm">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
					<Input
						placeholder="Search by title or author..."
						value={search}
						onChange={(e) =>
							navigate({
								search: (prev) => ({ ...prev, search: e.target.value }),
							})
						}
						className="pl-9"
					/>
				</div>
			</div>
			<div className="flex flex-wrap gap-2 mb-6">
				<button
					onClick={() =>
						navigate({ search: (prev) => ({ ...prev, categoryId: "" }) })
					}
					className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
						!categoryId ?
							"bg-neutral-900 text-white"
						:	"bg-neutral-100 text-neutral-900 hover:bg-neutral-200"
					}`}
				>
					All
				</button>
				{(categories ?? []).map((c) => (
					<button
						key={c.id}
						onClick={() =>
							navigate({
								search: (prev) => ({ ...prev, categoryId: String(c.id) }),
							})
						}
						className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
							categoryId === String(c.id) ?
								"bg-neutral-900 text-white"
							:	"bg-neutral-100 text-neutral-900 hover:bg-neutral-200"
						}`}
					>
						{c.name}
					</button>
				))}
			</div>
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
				{filtered.map((book) => (
					<Link key={book.id} to="/books/$id" params={{ id: String(book.id) }}>
						<Card className="overflow-hidden flex flex-col cursor-pointer transition-shadow hover:shadow-lg">
							<BookCover
								isbn={book.isbn}
								alt={book.title}
								size="M"
								className="w-full aspect-2/3"
							/>
							<CardContent className="flex-1 pt-4">
								<Badge variant="secondary" className="mb-2">
									Book
								</Badge>
								<CardTitle className="text-base line-clamp-1">
									{book.title}
								</CardTitle>
								<p className="text-sm text-neutral-500 mt-1">{book.author}</p>
								<p className="text-lg font-semibold mt-2">
									{formatPrice(book.price)}
								</p>
							</CardContent>
							<CardFooter>
								<AddToCartButton
									bookId={book.id}
									stock={book.stock}
									className="w-full"
								/>
							</CardFooter>
						</Card>
					</Link>
				))}
			</div>
		</div>
	);
}

export const Route = createFileRoute("/")({
	validateSearch: zodValidator(catalogSearchSchema),
	search: {
		middlewares: [stripSearchParams(defaultValues)],
	},
	component: CatalogPage,
});
