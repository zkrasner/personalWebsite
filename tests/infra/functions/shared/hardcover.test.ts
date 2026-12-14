import { describe, expect, it } from "vitest";
import {
  fetchReadBooks,
  toBooks,
  type HardcoverUserBook,
} from "../../../../infra/functions/shared/hardcover.js";

type Read = HardcoverUserBook["user_book_reads"][number];
type Contribution = HardcoverUserBook["book"]["contributions"][number];

const ub = (
  opts: {
    statusId?: number;
    reads?: Read[];
    contributions?: Contribution[];
    bookImage?: string | null;
    editionImage?: string | null;
    id?: number;
    series?: HardcoverUserBook["book"]["featured_book_series"];
  } = {},
): HardcoverUserBook => ({
  status_id: opts.statusId ?? 3,
  book: {
    id: opts.id ?? 1,
    title: "T",
    image: opts.bookImage ? { url: opts.bookImage } : null,
    contributions: opts.contributions ?? [
      { contribution: null, author: { name: "Someone" } },
    ],
    featured_book_series: opts.series ?? null,
  },
  edition: opts.editionImage ? { image: { url: opts.editionImage } } : null,
  user_book_reads: opts.reads ?? [],
});

describe("toBooks", () => {
  it("one entry per finished read", () => {
    const books = toBooks([
      ub({
        reads: [
          { started_at: "2026-01-13", finished_at: "2026-01-28" },
          { started_at: "2024-09-02", finished_at: "2024-09-08" },
        ],
      }),
    ]);
    expect(books.map((x) => [x.dateStarted, x.dateRead])).toEqual([
      ["2026-01-13", "2026-01-28"],
      ["2024-09-02", "2024-09-08"],
    ]);
  });

  it("undated read book yields one entry with null dates", () => {
    const books = toBooks([ub({ reads: [] })]);
    expect(books).toHaveLength(1);
    expect(books[0].dateRead).toBeNull();
    expect(books[0].dateStarted).toBeNull();
  });

  it("started-but-unfinished read row is ignored when a finished read exists", () => {
    const books = toBooks([
      ub({
        reads: [
          { started_at: "2026-11-01", finished_at: null },
          { started_at: "2025-01-01", finished_at: "2025-01-05" },
        ],
      }),
    ]);
    expect(books).toHaveLength(1);
    expect(books[0].dateRead).toBe("2025-01-05");
  });

  it("uses first read's started_at when no read is finished", () => {
    const books = toBooks([
      ub({ reads: [{ started_at: "2026-11-01", finished_at: null }] }),
    ]);
    expect(books).toHaveLength(1);
    expect(books[0].dateStarted).toBe("2026-11-01");
    expect(books[0].dateRead).toBeNull();
  });

  it("currently-reading re-read still yields past finished reads", () => {
    const books = toBooks([
      ub({
        statusId: 2,
        reads: [
          { started_at: "2026-12-01", finished_at: null },
          { started_at: "2024-09-02", finished_at: "2024-09-08" },
        ],
      }),
    ]);
    expect(books).toHaveLength(1);
    expect(books[0].dateRead).toBe("2024-09-08");
  });

  it("non-read status with no finished reads yields nothing", () => {
    const books = toBooks([
      ub({
        statusId: 2,
        reads: [{ started_at: "2026-12-01", finished_at: null }],
      }),
    ]);
    expect(books).toEqual([]);
  });

  it("author is first Author-role contributor", () => {
    const [book] = toBooks([
      ub({
        contributions: [
          { contribution: "Editor", author: { name: "Christopher Tolkien" } },
          { contribution: "Author", author: { name: "J.R.R. Tolkien" } },
        ],
      }),
    ]);
    expect(book.author).toBe("J.R.R. Tolkien");
  });

  it("author falls back to first contributor, then empty string", () => {
    const [a] = toBooks([
      ub({
        contributions: [
          { contribution: "Editor", author: { name: "Ed" } },
          { contribution: null, author: { name: "Other" } },
        ],
      }),
    ]);
    expect(a.author).toBe("Ed");
    const [b] = toBooks([ub({ contributions: [] })]);
    expect(b.author).toBe("");
  });

  it("cover prefers edition image, then book image, then empty", () => {
    expect(
      toBooks([ub({ editionImage: "e.jpg", bookImage: "b.jpg" })])[0].coverUrl,
    ).toBe("e.jpg");
    expect(toBooks([ub({ bookImage: "b.jpg" })])[0].coverUrl).toBe("b.jpg");
    expect(toBooks([ub()])[0].coverUrl).toBe("");
  });
});

describe("toBooks series", () => {
  it("maps featured series name and position", () => {
    const [book] = toBooks([
      ub({ series: { position: 2, series: { name: "The Hunger Games" } } }),
    ]);
    expect(book.series).toEqual({ name: "The Hunger Games", position: 2 });
  });

  it("null when no featured series or no position", () => {
    expect(toBooks([ub()])[0].series).toBeNull();
    expect(
      toBooks([ub({ series: { position: null, series: { name: "S" } } })])[0]
        .series,
    ).toBeNull();
  });
});

describe("toBooks frozen covers", () => {
  const frozen = new Set([42]);
  it("frozen book uses local cover", () => {
    const [a] = toBooks([ub({ id: 42, editionImage: "e.jpg" })], frozen);
    const [b] = toBooks([ub({ id: 7, editionImage: "e.jpg" })], frozen);
    expect(a.coverUrl).toBe("/covers/42.jpg");
    expect(b.coverUrl).toBe("e.jpg");
  });

  it("re-read of frozen book uses local cover on every entry", () => {
    const books = toBooks(
      [
        ub({
          id: 42,
          editionImage: "e.jpg",
          reads: [
            { started_at: "2026-01-13", finished_at: "2026-01-28" },
            { started_at: "2024-09-02", finished_at: "2024-09-08" },
          ],
        }),
      ],
      frozen,
    );
    expect(books.map((b) => b.coverUrl)).toEqual([
      "/covers/42.jpg",
      "/covers/42.jpg",
    ]);
  });
});

describe("fetchReadBooks", () => {
  const stub = (status: number, body: unknown) => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchFn = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify(body), { status });
    }) as unknown as typeof fetch;
    return { calls, fetchFn };
  };

  it("sends one query with Bearer token and userId variable", async () => {
    const rows = [ub()];
    const { calls, fetchFn } = stub(200, { data: { user_books: rows } });
    const result = await fetchReadBooks("abc", 217667, fetchFn);
    expect(result).toEqual(rows);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://api.hardcover.app/v1/graphql");
    const headers = calls[0].init.headers as Record<string, string>;
    expect(headers.authorization).toBe("Bearer abc");
    const sent = JSON.parse(calls[0].init.body as string);
    expect(sent.variables.userId).toBe(217667);
    expect(sent.query).toMatch(/book \{\s*id\b/);
    expect(sent.query).toContain("_or");
    expect(sent.query).toContain("order_by");

    const prefixed = stub(200, { data: { user_books: [] } });
    await fetchReadBooks("Bearer abc", 1, prefixed.fetchFn);
    expect(
      (prefixed.calls[0].init.headers as Record<string, string>).authorization,
    ).toBe("Bearer abc");
  });

  it("throws on non-2xx", async () => {
    const { fetchFn } = stub(401, {});
    await expect(fetchReadBooks("abc", 1, fetchFn)).rejects.toThrow(/401/);
  });

  it("throws on GraphQL errors", async () => {
    const { fetchFn } = stub(200, { errors: [{ message: "x" }] });
    await expect(fetchReadBooks("abc", 1, fetchFn)).rejects.toThrow(
      /GraphQL error: x/,
    );
  });
});
