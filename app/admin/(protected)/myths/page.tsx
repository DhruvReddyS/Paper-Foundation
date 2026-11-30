import Link from "next/link";
import { Plus } from "lucide-react";
import { connectDB } from "@/lib/db";
import { MythModel } from "@/lib/models";
import { MythsTable } from "@/components/admin/MythsTable";

export const dynamic = "force-dynamic";

export default async function AdminMythsList() {
  await connectDB();
  const docs = await MythModel.find().sort({ updatedAt: -1 }).lean();
  const rows = docs.map((d) => ({
    _id: String(d._id),
    myth: d.myth,
    category: d.category,
    status: d.status,
    featured: d.featured,
  }));
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-[1.5rem] text-ink leading-tight">Myths</h2>
          <p className="text-[13px] text-ink-2 mt-1">Bulk-publish a category at once.</p>
        </div>
        <Link
          href="/admin/myths/new"
          className="inline-flex items-center gap-2 h-9 px-4 rounded-[8px] bg-forest text-paper text-[13px] hover:bg-forest-deep"
        >
          <Plus size={14} /> New myth
        </Link>
      </div>
      <MythsTable rows={rows} />
    </div>
  );
}
