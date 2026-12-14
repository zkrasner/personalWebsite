import type { Book } from "./types.js";

const ENDPOINT = "https://api.hardcover.app/v1/graphql";
const STATUS_READ = 3;

export interface HardcoverUserBook {
  status_id: number;
  book: {
    id: number;
    title: string;
    image: { url: string } | null;
    contributions: {
      contribution: string | null;
      author: { name: string };
    }[];
    featured_book_series: {
      position: number | null;
      series: { name: string };
    } | null;
  };
  edition: { image: { url: string } | null } | null;
  user_book_reads: { started_at: string | null; finished_at: string | null }[];
}

export const READ_BOOKS_QUERY = `
query ReadBooks($userId: Int!) {
  user_books(
    where: {
      user_id: {_eq: $userId}
      _or: [
        {status_id: {_eq: ${STATUS_READ}}}
        {user_book_reads: {finished_at: {_is_null: false}}}
      ]
    }
    order_by: {id: asc}
  ) {
    status_id
    book {
      id
      title
      image { url }
      contributions { contribution author { name } }
      featured_book_series { position series { name } }
    }
    edition { image { url } }
    user_book_reads(order_by: {id: asc}) { started_at finished_at }
  }
}`;

export async function fetchReadBooks(
  token: string,
  userId: number,
  fetchFn: typeof fetch = fetch,
): Promise<HardcoverUserBook[]> {
  const res = await fetchFn(ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
    },
    body: JSON.stringify({ query: READ_BOOKS_QUERY, variables: { userId } }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${ENDPOINT}`);
  const json = (await res.json()) as {
    data?: { user_books: HardcoverUserBook[] };
    errors?: { message: string }[];
  };
  if (json.errors?.length) {
    throw new Error(
      `Hardcover GraphQL error: ${json.errors.map((e) => e.message).join("; ")}`,
    );
  }
  if (!json.data) throw new Error("Hardcover response missing data");
  return json.data.user_books;
}

function authorOf(contributions: HardcoverUserBook["book"]["contributions"]) {
  const author =
    contributions.find((c) => c.contribution === "Author") ?? contributions[0];
  return author?.author.name ?? "";
}

function seriesOf(
  fbs: HardcoverUserBook["book"]["featured_book_series"],
): Book["series"] {
  return fbs?.position != null
    ? { name: fbs.series.name, position: fbs.position }
    : null;
}

export function toBooks(
  userBooks: HardcoverUserBook[],
  frozenCoverIds: ReadonlySet<number> = new Set(),
): Book[] {
  return userBooks.flatMap((ub) => {
    const base = {
      title: ub.book.title,
      author: authorOf(ub.book.contributions),
      coverUrl: frozenCoverIds.has(ub.book.id)
        ? `/covers/${ub.book.id}.jpg`
        : (ub.edition?.image?.url ?? ub.book.image?.url ?? ""),
      series: seriesOf(ub.book.featured_book_series),
    };
    const finished = ub.user_book_reads.filter((r) => r.finished_at);
    if (finished.length === 0) {
      if (ub.status_id !== STATUS_READ) return [];
      return [
        {
          ...base,
          dateStarted: ub.user_book_reads[0]?.started_at ?? null,
          dateRead: null,
        },
      ];
    }
    return finished.map((r) => ({
      ...base,
      dateStarted: r.started_at,
      dateRead: r.finished_at,
    }));
  });
}
