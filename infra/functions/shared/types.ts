export interface Book {
  title: string;
  author: string;
  coverUrl: string;
  dateRead: string | null;
  dateStarted: string | null;
  series: { name: string; position: number } | null;
}
