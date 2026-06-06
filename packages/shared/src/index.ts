import { z } from "zod";

export const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
});

export type User = z.infer<typeof UserSchema>;

export const CreateUserSchema = UserSchema.omit({ id: true });
export type CreateUser = z.infer<typeof CreateUserSchema>;

export const ApiResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    data: z.unknown(),
  }),
  z.object({
    success: z.literal(false),
    error: z.string(),
  }),
]);

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export const BookSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  description: z.string(),
  priceCents: z.number().int().positive(),
  coverImageUrl: z.string().url(),
  isbn: z.string(),
  genre: z.string(),
  inStock: z.number().int().nonnegative(),
});

export type Book = z.infer<typeof BookSchema>;

export const CartItemSchema = z.object({
  bookId: z.string(),
  quantity: z.number().int().positive(),
});

export type CartItem = z.infer<typeof CartItemSchema>;

export const OrderSchema = z.object({
  id: z.string(),
  items: z.array(
    z.object({
      bookId: z.string(),
      title: z.string(),
      author: z.string(),
      priceCents: z.number().int().positive(),
      quantity: z.number().int().positive(),
    }),
  ),
  subtotalCents: z.number().int().positive(),
  taxCents: z.number().int().nonnegative(),
  totalCents: z.number().int().positive(),
  createdAt: z.string(),
});

export type Order = z.infer<typeof OrderSchema>;