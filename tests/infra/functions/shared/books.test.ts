import { describe, expect, it } from "vitest";
import { sortBooks } from "../../../../infra/functions/shared/books.js";
import type { Book } from "../../../../infra/functions/shared/types.js";

const b = (
  title: string,
  dateRead: string | null,
  series: Book["series"] = null,
): Book => ({
  title,
  author: "A",
  coverUrl: "",
  dateRead,
  dateStarted: null,
  series,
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

  it("undated series books cluster by series name, in position order", () => {
    const hg = (title: string, position: number) =>
      b(title, null, { name: "The Hunger Games", position });
    const sorted = sortBooks([
      hg("The Hunger Games", 1),
      b("1984", null),
      hg("Mockingjay", 3),
      b("Zebra", null),
      hg("Catching Fire", 2),
    ]);
    expect(sorted.map((x) => x.title)).toEqual([
      "1984",
      "The Hunger Games",
      "Catching Fire",
      "Mockingjay",
      "Zebra",
    ]);
  });

  it("dated books ignore series", () => {
    const s = (position: number) => ({ name: "S", position });
    const sorted = sortBooks([
      b("first", "2020-01-01", s(1)),
      b("second", "2024-01-01", s(2)),
    ]);
    expect(sorted.map((x) => x.title)).toEqual(["second", "first"]);
  });

  it("does not mutate the input", () => {
    const input = [b("old", "2020-01-01"), b("new", "2026-01-01")];
    sortBooks(input);
    expect(input[0].title).toBe("old");
  });
});
