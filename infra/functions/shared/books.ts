import type { Book } from "./types.js";

// Undated books keep series together: sort by series name (or title), then position.
const undatedKey = (b: Book) => b.series?.name ?? b.title;

export function sortBooks(books: Book[]): Book[] {
  return [...books].sort((a, b) => {
    if (a.dateRead && b.dateRead) {
      return (
        b.dateRead.localeCompare(a.dateRead) || a.title.localeCompare(b.title)
      );
    }
    if (a.dateRead) return -1;
    if (b.dateRead) return 1;
    return (
      undatedKey(a).localeCompare(undatedKey(b)) ||
      (a.series?.position ?? 0) - (b.series?.position ?? 0) ||
      a.title.localeCompare(b.title)
    );
  });
}
