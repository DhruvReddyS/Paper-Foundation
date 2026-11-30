"use client";

import { DataTable, type Column } from "@/components/admin/DataTable";

// Client component: column renderers and row links are functions, which can't be
// passed from a Server Component to the client DataTable.
export type Row = {
  _id: string;
  title: string;
  type: string;
  org: string;
  year?: number;
  status: "draft" | "published";
};

const cols: Column<Row>[] = [
  {
    key: "title",
    header: "Title",
    render: (r) => (
      <>
        <p className="text-ink font-medium leading-snug">{r.title}</p>
        <p className="text-ink-2 text-[12px] mt-0.5 capitalize">
          {r.type} · {r.org} {r.year ? `· ${r.year}` : ""}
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
      </span>
    ),
    className: "w-32",
  },
];

export function ResourcesTable({ rows }: { rows: Row[] }) {
  return (
    <DataTable<Row>
      rows={rows}
      columns={cols}
      searchableKeys={["title", "org", "type"]}
      bulkEndpoint="/api/resources/bulk"
      bulkActions={[
        { label: "Publish", action: "publish" },
        { label: "Unpublish", action: "unpublish" },
        { label: "Delete", action: "delete", tone: "danger" },
      ]}
      rowHref={(r) => `/admin/resources/${r._id}`}
      emptyLabel="No resources yet."
    />
  );
}
