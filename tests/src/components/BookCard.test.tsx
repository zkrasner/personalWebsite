// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import BookCard from "@/components/BookCard";
import type { Book } from "@/types/book";

afterEach(cleanup);

const book: Book = {
  title: "Title",
  author: "Author",
  coverUrl: "",
  dateRead: null,
  dateStarted: null,
};

describe("BookCard", () => {
  it("empty coverUrl renders title fallback, no img", () => {
    render(<BookCard book={book} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getAllByText("Title").length).toBeGreaterThan(0);
  });

  it('non-empty coverUrl renders img with alt "Title by Author"', () => {
    render(<BookCard book={{ ...book, coverUrl: "https://x.test/c.jpg" }} />);
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Title by Author");
  });
});
