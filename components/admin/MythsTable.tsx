"use client";

import { DataTable, type Column } from "@/components/admin/DataTable";
import { categoryLabel } from "@/lib/utils";

// Client component: column renderers and row links are functions, which can't be
// passed from a Server Component to the client DataTable.
export type Row = {
  _id: string;
  myth: string;
  category: string;
  status: "draft" | "published";
  featured: boolean;
};

const cols: Column<Row>[] = [
  {
    key: "myth",
    header: "Myth",
    render: (r) => (
      <p className="font-serif text-ink leading-snug line-clamp-2 italic">"{r.myth}"</p>
    ),
  },
  {
    key: "category",
    header: "Category",
    render: (r) => <span className="text-ink-2 text-[12px]">{categoryLabel(r.category)}</span>,
    className: "w-40",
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
];

export function MythsTable({ rows }: { rows: Row[] }) {
  return (
    <DataTable<Row>
      rows={rows}
      columns={cols}
      searchableKeys={["myth", "category"]}
      bulkEndpoint="/api/myths/bulk"
      bulkActions={[
        { label: "Publish", action: "publish" },
        { label: "Unpublish", action: "unpublish" },
        { label: "Feature", action: "feature" },
        { label: "Delete", action: "delete", tone: "danger" },
      ]}
      rowHref={(r) => `/admin/myths/${r._id}`}
      emptyLabel="No myths yet."
    />
  );
}
