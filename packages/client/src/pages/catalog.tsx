import { useState, useMemo } from "react";
import { Link } from "react-router";
import { BookOpen } from "lucide-react";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { useBooks } from "@/data/queries";
import { formatPrice } from "@/lib/utils";

export function CatalogPage() {
  const { data: books, isLoading } = useBooks();
  const genres = useMemo(() => ["All", ...new Set((books ?? []).map((b) => b.genre).sort())], [books]);
  const [genre, setGenre] = useState("All");

  const filtered = genre === "All" ? (books ?? []) : (books ?? []).filter((b) => b.genre === genre);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <BookOpen className="h-8 w-8 animate-pulse text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Browse Books</h1>
        <p className="text-muted-foreground mt-1">Discover your next great read</p>
      </div>
      <div className="flex flex-wrap gap-2 mb-6">
        {genres.map((g) => (
          <button
            key={g}
            onClick={() => setGenre(g)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              genre === g
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map((book) => (
          <Link key={book.id} to={`/books/${book.id}`}>
            <Card className="overflow-hidden flex flex-col cursor-pointer transition-shadow hover:shadow-lg">
              <img
                src={book.coverImageUrl}
                alt={book.title}
                className="h-48 w-full object-cover"
              />
              <CardContent className="flex-1 pt-4">
                <Badge variant="secondary" className="mb-2">{book.genre}</Badge>
                <CardTitle className="text-base line-clamp-1">{book.title}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{book.author}</p>
                <p className="text-lg font-semibold mt-2">{formatPrice(book.priceCents)}</p>
              </CardContent>
              <CardFooter>
                <AddToCartButton
                  bookId={book.id}
                  bookTitle={book.title}
                  inStock={book.inStock}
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