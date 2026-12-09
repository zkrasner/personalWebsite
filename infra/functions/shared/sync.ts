import { toBooks, type HardcoverUserBook } from "./hardcover.js";
import { sortBooks } from "./books.js";

export interface SyncDeps {
  fetchUserBooks: () => Promise<HardcoverUserBook[]>;
  save: (json: string) => Promise<void>;
}

export async function runSync(deps: SyncDeps): Promise<number> {
  const books = sortBooks(toBooks(await deps.fetchUserBooks()));
  if (books.length === 0) {
    throw new Error("Hardcover returned no read books; refusing to overwrite");
  }
  await deps.save(JSON.stringify(books));
  return books.length;
}
