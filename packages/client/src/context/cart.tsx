import { createContext, useContext, useCallback, type ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/data/api";
import type { CartItem } from "@bookstore/shared";

interface CartSummary {
	items: CartItem[];
	total: number;
}

interface CartContextValue {
	items: CartItem[];
	total: number;
	itemCount: number;
	isLoading: boolean;
	addItem: (bookId: number) => Promise<void>;
	removeItem: (bookId: number) => Promise<void>;
	updateQuantity: (bookId: number, quantity: number) => Promise<void>;
	clear: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
	const queryClient = useQueryClient();

	const { data: cart, isLoading } = useQuery<CartSummary>({
		queryKey: ["cart"],
		queryFn: () => api.cart.get(),
	});

	const invalidate = useCallback(() => {
		return queryClient.invalidateQueries({ queryKey: ["cart"] });
	}, [queryClient]);

	const addMutation = useMutation({
		mutationFn: (bookId: number) => api.cart.add(bookId),
		onSuccess: invalidate,
	});

	const removeMutation = useMutation({
		mutationFn: (bookId: number) => api.cart.remove(bookId),
		onSuccess: invalidate,
	});

	const updateMutation = useMutation({
		mutationFn: ({ bookId, quantity }: { bookId: number; quantity: number }) =>
			api.cart.update(bookId, quantity),
		onSuccess: invalidate,
	});

	const clearMutation = useMutation({
		mutationFn: () => api.cart.clear(),
		onSuccess: invalidate,
	});

	const items = cart?.items ?? [];
	const total = cart?.total ?? 0;
	const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

	const addItem = useCallback(
		async (bookId: number) => {
			await addMutation.mutateAsync(bookId);
		},
		[addMutation],
	);

	const removeItem = useCallback(
		async (bookId: number) => {
			await removeMutation.mutateAsync(bookId);
		},
		[removeMutation],
	);

	const updateQuantity = useCallback(
		async (bookId: number, quantity: number) => {
			await updateMutation.mutateAsync({ bookId, quantity });
		},
		[updateMutation],
	);

	const clear = useCallback(async () => {
		await clearMutation.mutateAsync();
	}, [clearMutation]);

	const value: CartContextValue = {
		items,
		total,
		itemCount,
		isLoading,
		addItem,
		removeItem,
		updateQuantity,
		clear,
	};

	return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
	const ctx = useContext(CartContext);
	if (!ctx) throw new Error("useCart must be used within CartProvider");
	return ctx;
}
