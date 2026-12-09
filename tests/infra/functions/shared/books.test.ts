import { describe, expect, it } from "vitest";
import { sortBooks } from "../../../../infra/functions/shared/books.js";
import type { Book } from "../../../../infra/functions/shared/types.js";

const b = (title: string, dateRead: string | null): Book => ({
  title,
  author: "A",
  coverUrl: "",
  dateRead,
  dateStarted: null,
});

describe("sortBooks", () => {
  it("newest dateRead first, nulls last", () => {
    const sorted = sortBooks([
      b("none", null),
      b("old", "2020-01-01"),
      b("new", "2026-01-01"),
    ]);
    expect(sorted.map((x) => x.title)).toEqual(["new", "old", "none"]);
  });

  it("ties break by title", () => {
    const sorted = sortBooks([
      b("b", "2020-01-01"),
      b("z", null),
      b("a", "2020-01-01"),
      b("c", null),
    ]);
    expect(sorted.map((x) => x.title)).toEqual(["a", "b", "c", "z"]);
  });

  it("does not mutate the input", () => {
    const input = [b("old", "2020-01-01"), b("new", "2026-01-01")];
    sortBooks(input);
    expect(input[0].title).toBe("old");
  });
});
