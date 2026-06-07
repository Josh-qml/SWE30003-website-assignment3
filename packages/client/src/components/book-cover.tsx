import { useState } from "react";
import { getBookCoverUrl } from "@/lib/utils";

interface BookCoverProps {
	isbn: string | null;
	alt: string;
	size?: "S" | "M" | "L";
	className?: string;
}

export function BookCover({
	isbn,
	alt,
	size = "M",
	className = "",
}: BookCoverProps) {
	const [loaded, setLoaded] = useState(false);
	const [errored, setErrored] = useState(false);

	return (
		<div className={`relative overflow-hidden bg-neutral-100 ${className}`}>
			<img
				src="/placeholder-book.svg"
				alt=""
				aria-hidden
				className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-300 ${!errored && isbn && loaded ? "opacity-0" : "opacity-100"}`}
			/>
			{!errored && isbn && (
				<img
					src={getBookCoverUrl(isbn, size)}
					alt={alt}
					loading="lazy"
					onLoad={() => setLoaded(true)}
					onError={() => setErrored(true)}
					className={`absolute inset-0 w-full h-full object-contain bg-white transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
				/>
			)}
		</div>
	);
}
