import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
	return `$${price.toFixed(2)}`;
}

export function getBookCoverUrl(
	isbn: string | null,
	size: "S" | "M" | "L" = "M",
): string {
	if (!isbn) return `/placeholder-book.svg`;
	return `https://covers.openlibrary.org/b/isbn/${isbn}-${size}.jpg?default=false`;
}
