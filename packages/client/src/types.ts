export type ReceiptState = {
	receiptNumber: string;
	customerName: string;
	customerEmail: string;
	items: {
		title: string;
		author: string;
		quantity: number;
		price: number;
		lineTotal: number;
	}[];
	total: number;
};
