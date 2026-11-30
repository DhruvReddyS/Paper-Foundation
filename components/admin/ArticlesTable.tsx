"use client";

import { DataTable, type Column } from "@/components/admin/DataTable";
import { categoryLabel, formatDate } from "@/lib/utils";

// Client component: column renderers and row links are functions, which can't be
// passed from a Server Component to the client DataTable.
export type Row = {
  _id: string;
  title: string;
  category: string;
  author: string;
  status: "draft" | "published";
  publishedAt?: string;
  updatedAt: string;
  featured: boolean;
};

const cols: Column<Row>[] = [
  {
    key: "title",
    header: "Title",
    render: (r) => (
      <>
        <p className="text-ink font-medium leading-snug">{r.title}</p>
        <p className="text-ink-2 text-[12px] mt-0.5">
          {categoryLabel(r.category)} · {r.author}
        </p>
      </>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (r) => (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] uppercase tracking-[0.12em] ${
          r.status === "published" ? "bg-forest/10 text-forest" : "bg-amber-50 text-amber-800"
        }`}
      >
        {r.status}
        {r.featured && <span className="ml-1 text-copper">★</span>}
      </span>
    ),
    className: "w-32",
  },
  {
    key: "date",
    header: "Date",
    render: (r) => (
      <span className="text-ink-2 text-[12px]">
        {r.status === "published"
          ? formatDate(r.publishedAt)
          : `Updated ${formatDate(r.updatedAt)}`}
      </span>
    ),
    className: "w-44",
  },
];

export function ArticlesTable({ rows }: { rows: Row[] }) {
  return (
    <DataTable<Row>
      rows={rows}
      columns={cols}
      searchableKeys={["title", "author", "category"]}
      bulkEndpoint="/api/articles/bulk"
      bulkActions={[
        { label: "Publish", action: "publish" },
        { label: "Unpublish", action: "unpublish" },
        { label: "Feature", action: "feature" },
        { label: "Unfeature", action: "unfeature" },
        { label: "Delete", action: "delete", tone: "danger" },
      ]}
      rowHref={(r) => `/admin/articles/${r._id}`}
      emptyLabel="No articles yet. Write the first one."
    />
  );
}
