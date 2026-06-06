import { createContext, useContext, useReducer, type ReactNode } from "react";
import type { CartItem } from "@bookstore/shared";

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD_ITEM"; bookId: string; maxQuantity?: number }
  | { type: "REMOVE_ITEM"; bookId: string }
  | { type: "UPDATE_QUANTITY"; bookId: string; quantity: number; maxQuantity?: number }
  | { type: "CLEAR" };

interface CartContextValue extends CartState {
  addItem: (bookId: string, maxQuantity?: number) => void;
  removeItem: (bookId: string) => void;
  updateQuantity: (bookId: string, quantity: number, maxQuantity?: number) => void;
  clear: () => void;
  itemCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((i) => i.bookId === action.bookId);
      if (existing) {
        const newQty = action.maxQuantity != null
          ? Math.min(existing.quantity + 1, action.maxQuantity)
          : existing.quantity + 1;
        return {
          items: state.items.map((i) =>
            i.bookId === action.bookId ? { ...i, quantity: newQty } : i,
          ),
        };
      }
      return { items: [...state.items, { bookId: action.bookId, quantity: 1 }] };
    }
    case "REMOVE_ITEM":
      return { items: state.items.filter((i) => i.bookId !== action.bookId) };
    case "UPDATE_QUANTITY": {
      const clamped = action.maxQuantity != null
        ? Math.min(action.quantity, action.maxQuantity)
        : action.quantity;
      if (clamped <= 0) {
        return { items: state.items.filter((i) => i.bookId !== action.bookId) };
      }
      return {
        items: state.items.map((i) =>
          i.bookId === action.bookId ? { ...i, quantity: clamped } : i,
        ),
      };
    }
    case "CLEAR":
      return { items: [] };
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const value: CartContextValue = {
    ...state,
    addItem: (bookId, maxQuantity) => dispatch({ type: "ADD_ITEM", bookId, maxQuantity }),
    removeItem: (bookId) => dispatch({ type: "REMOVE_ITEM", bookId }),
    updateQuantity: (bookId, quantity, maxQuantity) => dispatch({ type: "UPDATE_QUANTITY", bookId, quantity, maxQuantity }),
    clear: () => dispatch({ type: "CLEAR" }),
    itemCount: state.items.reduce((sum, i) => sum + i.quantity, 0),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}