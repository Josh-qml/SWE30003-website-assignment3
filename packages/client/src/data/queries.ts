import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchBooks, fetchBookById, submitOrder } from "./api";
import type { Book } from "@bookstore/shared";

export function useBooks() {
  return useQuery<Book[]>({
    queryKey: ["books"],
    queryFn: fetchBooks,
  });
}

export function useBook(id: string) {
  return useQuery<Book | null>({
    queryKey: ["books", id],
    queryFn: () => fetchBookById(id),
    enabled: !!id,
  });
}

export function useSubmitOrder() {
  return useMutation({
    mutationFn: ({
      items,
      customerInfo,
    }: {
      items: { bookId: string; quantity: number }[];
      customerInfo: { name: string; email: string };
    }) => submitOrder(items, customerInfo),
  });
}