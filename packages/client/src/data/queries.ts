import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { Book, Category } from "@bookstore/shared";

export function useBooks(categoryId?: number, q?: string) {
	return useQuery<Book[]>({
		queryKey: ["books", categoryId, q],
		queryFn: () => api.books.list(categoryId, q),
	});
}

export function useBook(id: number) {
	return useQuery<Book | null>({
		queryKey: ["books", id],
		queryFn: async () => {
			try {
				return await api.books.get(id);
			} catch {
				return null;
			}
		},
		enabled: !!id,
	});
}

export function useCategories() {
	return useQuery<Category[]>({
		queryKey: ["categories"],
		queryFn: () => api.books.categories(),
	});
}

export function useSubmitOrder() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (address: string) => api.orders.create(address),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["orders"] });
			queryClient.invalidateQueries({ queryKey: ["cart"] });
		},
	});
}

export function useOrders() {
	return useQuery({
		queryKey: ["orders"],
		queryFn: () => api.orders.list(),
	});
}

export function useOrder(id: number) {
	return useQuery({
		queryKey: ["orders", id],
		queryFn: () => api.orders.get(id),
		enabled: !!id,
	});
}

export function useReceipt(orderId: number) {
	return useQuery({
		queryKey: ["receipt", orderId],
		queryFn: () => api.orders.receipt(orderId),
		enabled: !!orderId,
	});
}