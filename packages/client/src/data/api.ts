import type { Book } from "@bookstore/shared";

const BOOKS: Book[] = [
  {
    id: "1",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    description:
      "Set in the Jazz Age on Long Island, the novel depicts narrator Nick Carraway's interactions with mysterious millionaire Jay Gatsby and Gatsby's obsession to reunite with his former lover, Daisy Buchanan.",
    priceCents: 1299,
    coverImageUrl: "https://picsum.photos/seed/gatsby/400/600",
    isbn: "978-0-7432-7356-5",
    genre: "Classic",
    inStock: 12,
  },
  {
    id: "2",
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    description:
      "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it. Through the young eyes of Scout and Jem Finch, Harper Lee explores with exuberant humor the irrationality of adult attitudes to race and class.",
    priceCents: 1499,
    coverImageUrl: "https://picsum.photos/seed/mockingbird/400/600",
    isbn: "978-0-06-112008-4",
    genre: "Classic",
    inStock: 8,
  },
  {
    id: "3",
    title: "1984",
    author: "George Orwell",
    description:
      "Among the most terrifying novels ever written, 1984 is a startling and haunting exploration of totalitarianism, surveillance, and the manipulation of truth.",
    priceCents: 1199,
    coverImageUrl: "https://picsum.photos/seed/1984/400/600",
    isbn: "978-0-452-28423-4",
    genre: "Dystopian",
    inStock: 15,
  },
  {
    id: "4",
    title: "Dune",
    author: "Frank Herbert",
    description:
      "Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, heir to a noble family tasked with ruling an inhospitable world where the only thing of value is the spice melange.",
    priceCents: 1799,
    coverImageUrl: "https://picsum.photos/seed/dune/400/600",
    isbn: "978-0-441-17271-9",
    genre: "Science Fiction",
    inStock: 5,
  },
  {
    id: "5",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    description:
      "Since its immediate success in 1813, Pride and Prejudice has remained one of the most popular novels in the English language. It portrays life in the genteel rural society of the day.",
    priceCents: 999,
    coverImageUrl: "https://picsum.photos/seed/pride/400/600",
    isbn: "978-0-14-143951-8",
    genre: "Romance",
    inStock: 20,
  },
  {
    id: "6",
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    description:
      "Bilbo Baggins is a hobbit who enjoys a comfortable, unambitious life, rarely traveling farther than the pantry of his hobbit-hole in Bag End. But his contentment is disturbed when the wizard Gandalf arrives with a company of dwarves.",
    priceCents: 1599,
    coverImageUrl: "https://picsum.photos/seed/hobbit/400/600",
    isbn: "978-0-547-92822-7",
    genre: "Fantasy",
    inStock: 10,
  },
  {
    id: "7",
    title: "Brave New World",
    author: "Aldous Huxley",
    description:
      "A towering classic of dystopian fiction, Brave New World paints a chilling picture of a future where humans are genetically engineered and conditioned into a rigid social hierarchy.",
    priceCents: 1399,
    coverImageUrl: "https://picsum.photos/seed/bravenew/400/600",
    isbn: "978-0-06-085052-4",
    genre: "Dystopian",
    inStock: 7,
  },
  {
    id: "8",
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    description:
      "The hero-narrator of The Catcher in the Rye is an ancient child of sixteen, a native New Yorker named Holden Caulfield. Through circumstances that tend to preclude adult life, Holden moves through the city encountering loss and longing.",
    priceCents: 1099,
    coverImageUrl: "https://picsum.photos/seed/catcher/400/600",
    isbn: "978-0-316-76948-0",
    genre: "Classic",
    inStock: 0,
  },
];

const SIMULATED_DELAY_MS = 300;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchBooks(): Promise<Book[]> {
  await delay(SIMULATED_DELAY_MS);
  return BOOKS;
}

export async function fetchBookById(id: string): Promise<Book | null> {
  await delay(SIMULATED_DELAY_MS);
  return BOOKS.find((b) => b.id === id) ?? null;
}

export async function submitOrder(
  items: { bookId: string; quantity: number }[],
  _customerInfo: { name: string; email: string },
): Promise<{ orderId: string; totalCents: number }> {
  await delay(600);
  const totalCents = items.reduce((sum, item) => {
    const book = BOOKS.find((b) => b.id === item.bookId);
    return sum + (book?.priceCents ?? 0) * item.quantity;
  }, 0);
  const taxCents = Math.round(totalCents * 0.08);
  return {
    orderId: `ORD-${Date.now().toString(36).toUpperCase()}`,
    totalCents: totalCents + taxCents,
  };
}

export { BOOKS };