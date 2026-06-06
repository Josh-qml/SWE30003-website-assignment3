export type ReceiptState = {
	orderId: string;
	items: {
		bookId: string;
		title: string;
		author: string;
		priceCents: number;
		quantity: number;
	}[];
	subtotalCents: number;
	taxCents: number;
	totalCents: number;
};
