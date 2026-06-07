import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type {
	Book,
	Category,
	InventoryItem,
	SalesReport,
	DailySale,
	Order,
	Shipment,
} from "@bookstore/shared";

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
			queryClient.invalidateQueries({ queryKey: ["books"] });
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

export function useAdminOrders() {
	return useQuery<Order[]>({
		queryKey: ["admin-orders"],
		queryFn: () => api.admin.listOrders(),
	});
}

export function usePaidOrders() {
	return useQuery<Order[]>({
		queryKey: ["admin-orders-paid"],
		queryFn: () => api.admin.listPaidOrders(),
	});
}

export function useUpdateOrderStatus() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ orderId, status }: { orderId: number; status: string }) =>
			api.admin.updateOrderStatus(orderId, status),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
			queryClient.invalidateQueries({ queryKey: ["admin-orders-paid"] });
			queryClient.invalidateQueries({ queryKey: ["admin-sales-report"] });
			queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
		},
	});
}

export function useSalesReport(from?: string, to?: string) {
	return useQuery<SalesReport>({
		queryKey: ["admin-sales-report", from, to],
		queryFn: () => api.admin.salesReport(from, to),
	});
}

export function useSalesReportDaily(from?: string, to?: string) {
	return useQuery<DailySale[]>({
		queryKey: ["admin-sales-report-daily", from, to],
		queryFn: () => api.admin.salesReportDaily(from, to),
	});
}

export function useInventory() {
	return useQuery<InventoryItem[]>({
		queryKey: ["admin-inventory"],
		queryFn: () => api.admin.listInventory(),
	});
}

export function useUpdateStock() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ bookId, qty }: { bookId: number; qty: number }) =>
			api.admin.updateStock(bookId, qty),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-inventory"] });
		},
	});
}

export function useShipments() {
	return useQuery<Shipment[]>({
		queryKey: ["admin-shipments"],
		queryFn: () => api.admin.listShipments(),
	});
}

export function useCreateShipment() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orderId: number) => api.admin.createShipment(orderId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
			queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
			queryClient.invalidateQueries({ queryKey: ["admin-orders-paid"] });
		},
	});
}

export function useUpdateShipmentStatus() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, status }: { id: number; status: string }) =>
			api.admin.updateShipmentStatus(id, status),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
		},
	});
}
