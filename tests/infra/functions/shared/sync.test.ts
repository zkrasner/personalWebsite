import { describe, expect, it, vi } from "vitest";
import { runSync } from "../../../../infra/functions/shared/sync.js";
import type { HardcoverUserBook } from "../../../../infra/functions/shared/hardcover.js";

const ub = (title: string, finished: string): HardcoverUserBook => ({
  status_id: 3,
  book: {
    id: 1,
    title,
    image: null,
    contributions: [{ contribution: "Author", author: { name: "A" } }],
    featured_book_series: null,
  },
  edition: null,
  user_book_reads: [{ started_at: null, finished_at: finished }],
});

describe("runSync", () => {
  it("saves sorted books and returns count", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const count = await runSync({
      fetchUserBooks: async () => [
        ub("old", "2020-01-01"),
        ub("new", "2026-01-01"),
      ],
      save,
    });
    expect(count).toBe(2);
    expect(save).toHaveBeenCalledOnce();
    const saved = JSON.parse(save.mock.calls[0][0]);
    expect(saved.map((b: { title: string }) => b.title)).toEqual([
      "new",
      "old",
    ]);
  });

  it("refuses to save when zero books", async () => {
    const save = vi.fn();
    await expect(
      runSync({ fetchUserBooks: async () => [], save }),
    ).rejects.toThrow(/no read books/i);
    expect(save).not.toHaveBeenCalled();
  });

  it("does not save when fetch fails", async () => {
    const save = vi.fn();
    await expect(
      runSync({
        fetchUserBooks: async () => {
          throw new Error("boom");
        },
        save,
      }),
    ).rejects.toThrow("boom");
    expect(save).not.toHaveBeenCalled();
  });
});
