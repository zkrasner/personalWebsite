import { http, type HttpFunction } from "@google-cloud/functions-framework";
import { Storage } from "@google-cloud/storage";
import { fetchReadBooks } from "./shared/hardcover.js";
import { runSync } from "./shared/sync.js";

const BUCKET_NAME = process.env.BUCKET_NAME!;
const BOOKS_FILE = "books.json";
const HARDCOVER_TOKEN = process.env.HARDCOVER_TOKEN;
const HARDCOVER_USER_ID = process.env.HARDCOVER_USER_ID;

if (!HARDCOVER_TOKEN || !HARDCOVER_USER_ID) {
  throw new Error("HARDCOVER_TOKEN and HARDCOVER_USER_ID must be set");
}

const storage = new Storage();

const handler: HttpFunction = async (_req, res) => {
  try {
    const count = await runSync({
      fetchUserBooks: () =>
        fetchReadBooks(HARDCOVER_TOKEN, Number(HARDCOVER_USER_ID)),
      save: (json) =>
        storage
          .bucket(BUCKET_NAME)
          .file(BOOKS_FILE)
          .save(json, { contentType: "application/json" }),
    });
    console.log(`Wrote ${count} books to gs://${BUCKET_NAME}/${BOOKS_FILE}`);
    res.status(200).json({ ok: true, count });
  } catch (err) {
    // The alert in infra/terraform/monitoring.tf matches this text; keep in sync.
    console.error("Sync failed:", err);
    res.status(500).json({ ok: false, error: "Sync failed" });
  }
};

http("syncBooks", handler);
