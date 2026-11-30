import Link from "next/link";
import { Plus } from "lucide-react";
import { connectDB } from "@/lib/db";
import { ResourceModel } from "@/lib/models";
import { ResourcesTable } from "@/components/admin/ResourcesTable";

export const dynamic = "force-dynamic";

export default async function AdminResources() {
  await connectDB();
  const docs = await ResourceModel.find().sort({ updatedAt: -1 }).lean();
  const rows = docs.map((d) => ({
    _id: String(d._id),
    title: d.title,
    type: d.type,
    org: d.org,
    year: d.year || undefined,
    status: d.status,
  }));
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-[1.5rem] text-ink leading-tight">Resources</h2>
          <p className="text-[13px] text-ink-2 mt-1">External reports we link to publicly.</p>
        </div>
        <Link
          href="/admin/resources/new"
          className="inline-flex items-center gap-2 h-9 px-4 rounded-[8px] bg-forest text-paper text-[13px] hover:bg-forest-deep"
        >
          <Plus size={14} /> New resource
        </Link>
      </div>
      <ResourcesTable rows={rows} />
    </div>
  );
}
