import type { Book } from "./types.js";

export function sortBooks(books: Book[]): Book[] {
  return [...books].sort((a, b) => {
    if (a.dateRead && b.dateRead) {
      return (
        b.dateRead.localeCompare(a.dateRead) || a.title.localeCompare(b.title)
      );
    }
    if (a.dateRead) return -1;
    if (b.dateRead) return 1;
    return a.title.localeCompare(b.title);
  });
}
