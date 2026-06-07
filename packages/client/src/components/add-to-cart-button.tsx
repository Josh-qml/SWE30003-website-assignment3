import { useState, useCallback } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart";
import { useAuth } from "@/context/auth";
import { useNavigate } from "@tanstack/react-router";

interface AddToCartButtonProps {
	bookId: number;
	stock: number;
	size?: "default" | "sm" | "lg" | "icon";
	className?: string;
}

export function AddToCartButton({
	bookId,
	stock,
	size = "sm",
	className,
}: AddToCartButtonProps) {
	const { addItem } = useCart();
	const { user } = useAuth();
	const navigate = useNavigate();
	const [added, setAdded] = useState(false);

	const handleClick = useCallback(
		async (e?: React.MouseEvent) => {
			e?.preventDefault();
			if (!user) {
				navigate({ to: "/login" });
				return;
			}
			try {
				await addItem(bookId);
				setAdded(true);
				setTimeout(() => setAdded(false), 1500);
			} catch {
				// server handles stock/validation errors
			}
		},
		[addItem, bookId, user, navigate],
	);

	return (
		<Button
			size={size}
			className={className}
			onClick={handleClick}
			disabled={stock === 0 || added}
			variant={added ? "secondary" : "default"}
		>
			{stock === 0 ?
				"Out of Stock"
			: added ?
				<>
					<Check className="h-4 w-4" /> Added
				</>
			:	"Add to Cart"}
		</Button>
	);
}
