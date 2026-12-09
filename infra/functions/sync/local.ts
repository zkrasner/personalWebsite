// Local runner for `make sync-books`. Dry run (prints only) unless WRITE=1.
import { fetchReadBooks } from "./shared/hardcover.js";
import { runSync } from "./shared/sync.js";

const token = process.env.HARDCOVER_TOKEN;
const userId = process.env.HARDCOVER_USER_ID;
if (!token || !userId) {
  throw new Error("HARDCOVER_TOKEN and HARDCOVER_USER_ID must be set");
}

const dryRun = process.env.WRITE !== "1";

async function save(json: string): Promise<void> {
  if (dryRun) {
    const books = JSON.parse(json);
    console.log(`DRY RUN: ${books.length} entries; first 3:`);
    console.log(JSON.stringify(books.slice(0, 3), null, 2));
    console.log(
      "Red Rising entries:",
      books
        .filter((b: { title: string }) => /red rising/i.test(b.title))
        .map(
          (b: { title: string; dateRead: string | null }) =>
            `${b.title} (${b.dateRead})`,
        ),
    );
    return;
  }
  const { Storage } = await import("@google-cloud/storage");
  await new Storage()
    .bucket(process.env.BUCKET_NAME!)
    .file("books.json")
    .save(json, { contentType: "application/json" });
}

const count = await runSync({
  fetchUserBooks: () => fetchReadBooks(token, Number(userId)),
  save,
});
console.log(
  `Synced ${count} books${dryRun ? " (dry run, nothing written)" : ""}`,
);
