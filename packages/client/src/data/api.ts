import type {
	Book,
	CartSummary,
	Category,
	DailySale,
	InventoryItem,
	Order,
	Receipt,
	SalesReport,
	Shipment,
} from "@bookstore/shared";

const API_BASE = "/api";

async function rawRequest<T>(path: string, opts?: RequestInit): Promise<T> {
	const res = await fetch(`${API_BASE}${path}`, {
		...opts,
		headers: {
			...(opts?.body ? { "Content-Type": "application/json" } : {}),
			...opts?.headers,
		},
	});
	if (!res.ok) {
		const body = await res.json().catch(() => null);
		throw new Error(body?.error ?? `Request failed: ${res.status}`);
	}
	return res.json();
}

async function apiRequest<T>(path: string, opts?: RequestInit): Promise<T> {
	const res = await fetch(`${API_BASE}${path}`, {
		...opts,
		headers: {
			...(opts?.body ? { "Content-Type": "application/json" } : {}),
			...opts?.headers,
		},
	});
	if (!res.ok) {
		const body = await res.json().catch(() => ({}));
		throw new Error(body.error ?? `Request failed: ${res.status}`);
	}
	const body = await res.json();
	if (body.success === false) {
		throw new Error(body.error ?? `Request failed: ${res.status}`);
	}
	return body.data ?? body;
}

export const api = {
	auth: {
		me() {
			return apiRequest<{
				id: number;
				name: string;
				email: string;
				role: string;
				address: string;
			}>("/auth/me");
		},
		register(name: string, email: string, password: string, address: string) {
			return apiRequest<{
				id: number;
				name: string;
				email: string;
				role: string;
			}>("/auth/register", {
				method: "POST",
				body: JSON.stringify({ name, email, password, address }),
			});
		},
		login(email: string, password: string) {
			return apiRequest<{
				id: number;
				name: string;
				email: string;
				role: string;
			}>("/auth/login", {
				method: "POST",
				body: JSON.stringify({ email, password }),
			});
		},
		logout() {
			return rawRequest<{ success: boolean }>("/auth/logout", {
				method: "POST",
			});
		},
	},

	books: {
		list(categoryId?: number, q?: string): Promise<Book[]> {
			const params = new URLSearchParams();
			if (categoryId) params.set("categoryId", String(categoryId));
			if (q) params.set("q", q);
			const qs = params.toString();
			return rawRequest<Book[]>(`/books${qs ? `?${qs}` : ""}`);
		},
		get(id: number) {
			return rawRequest<Book>(`/books/${id}`);
		},
		categories() {
			return rawRequest<Category[]>("/books/categories");
		},
	},

	cart: {
		get() {
			return rawRequest<CartSummary>("/cart");
		},
		add(bookId: number, quantity = 1) {
			return apiRequest<void>("/cart/add", {
				method: "POST",
				body: JSON.stringify({ bookId, quantity }),
			});
		},
		update(bookId: number, quantity: number) {
			return apiRequest<void>("/cart/update", {
				method: "PUT",
				body: JSON.stringify({ bookId, quantity }),
			});
		},
		remove(bookId: number) {
			return apiRequest<void>(`/cart/${bookId}`, { method: "DELETE" });
		},
		clear() {
			return apiRequest<void>("/cart/clear", { method: "POST" });
		},
	},

	orders: {
		create(address: string) {
			return apiRequest<Order>("/orders", {
				method: "POST",
				body: JSON.stringify({ address }),
			});
		},
		list() {
			return rawRequest<Order[]>("/orders");
		},
		get(id: number) {
			return rawRequest<Order>(`/orders/${id}`);
		},
		receipt(id: number) {
			return rawRequest<Receipt>(`/orders/${id}/receipt`);
		},
		cancel(id: number) {
			return apiRequest<void>(`/orders/${id}/cancel`, { method: "POST" });
		},
	},

	admin: {
		addBook(data: {
			title: string;
			author: string;
			price: number;
			description: string;
			categoryId: number;
			stock: number;
		}) {
			return apiRequest<Book>("/admin/books", {
				method: "POST",
				body: JSON.stringify(data),
			});
		},
		updateBook(
			id: number,
			data: Partial<{
				title: string;
				author: string;
				price: number;
				description: string;
				categoryId: number;
				stock: number;
			}>,
		) {
			return apiRequest<void>(`/admin/books/${id}`, {
				method: "PUT",
				body: JSON.stringify(data),
			});
		},
		removeBook(id: number) {
			return apiRequest<void>(`/admin/books/${id}`, { method: "DELETE" });
		},
		addCategory(name: string) {
			return apiRequest<Category>("/admin/categories", {
				method: "POST",
				body: JSON.stringify({ name }),
			});
		},
		listInventory() {
			return rawRequest<InventoryItem[]>("/admin/inventory");
		},
		updateStock(bookId: number, qty: number) {
			return apiRequest<void>(`/admin/inventory/${bookId}`, {
				method: "PUT",
				body: JSON.stringify({ qty }),
			});
		},
		listOrders() {
			return rawRequest<Order[]>("/admin/orders");
		},
		listPaidOrders() {
			return rawRequest<Order[]>("/admin/orders/paid");
		},
		updateOrderStatus(orderId: number, status: string) {
			return apiRequest<void>(`/admin/orders/${orderId}/status`, {
				method: "PUT",
				body: JSON.stringify({ status }),
			});
		},
		salesReport(from?: string, to?: string) {
			const params = new URLSearchParams();
			if (from) params.set("from", from);
			if (to) params.set("to", to);
			const qs = params.toString();
			return rawRequest<SalesReport>(
				`/admin/sales-report${qs ? `?${qs}` : ""}`,
			);
		},
		salesReportDaily(from?: string, to?: string) {
			const params = new URLSearchParams();
			if (from) params.set("from", from);
			if (to) params.set("to", to);
			const qs = params.toString();
			return rawRequest<DailySale[]>(
				`/admin/sales-report/daily${qs ? `?${qs}` : ""}`,
			);
		},
		listShipments() {
			return rawRequest<Shipment[]>("/admin/shipments");
		},
		createShipment(orderId: number) {
			return apiRequest<void>("/admin/shipments", {
				method: "POST",
				body: JSON.stringify({ orderId }),
			});
		},
		updateShipmentStatus(id: number, status: string) {
			return apiRequest<void>(`/admin/shipments/${id}/status`, {
				method: "PUT",
				body: JSON.stringify({ status }),
			});
		},
	},

	shipments: {
		list() {
			return rawRequest<unknown[]>("/shipments");
		},
		get(id: number) {
			return rawRequest<unknown>(`/shipments/${id}`);
		},
		getByOrder(orderId: number) {
			return rawRequest<unknown>(`/shipments/order/${orderId}`);
		},
	},
};
