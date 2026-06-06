import { useState, useCallback } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart";

interface AddToCartButtonProps {
  bookId: string;
  bookTitle: string;
  inStock: number;
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function AddToCartButton({ bookId, bookTitle, inStock, size = "sm", className }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleClick = useCallback(
    (e?: React.MouseEvent) => {
      e?.preventDefault();
      addItem(bookId, inStock);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    },
    [addItem, bookId, bookTitle],
  );

  return (
    <Button
      size={size}
      className={className}
      onClick={handleClick}
      disabled={inStock === 0 || added}
      variant={added ? "secondary" : "default"}
    >
      {inStock === 0 ? "Out of Stock" : added ? <><Check className="h-4 w-4" /> Added</> : "Add to Cart"}
    </Button>
  );
}