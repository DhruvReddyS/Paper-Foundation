import Link from "next/link";
import { Plus } from "lucide-react";
import { connectDB } from "@/lib/db";
import { ArticleModel } from "@/lib/models";
import { ArticlesTable } from "@/components/admin/ArticlesTable";

export const dynamic = "force-dynamic";

export default async function AdminArticlesList() {
  await connectDB();
  const docs = await ArticleModel.find()
    .sort({ updatedAt: -1 })
    .select("title category author status publishedAt updatedAt featured")
    .lean();
  const rows = docs.map((d) => ({
    _id: String(d._id),
    title: d.title,
    category: d.category,
    author: d.author,
    status: d.status,
    publishedAt: d.publishedAt ? d.publishedAt.toString() : undefined,
    updatedAt: d.updatedAt.toString(),
    featured: d.featured,
  }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-[1.5rem] text-ink leading-tight">Articles</h2>
          <p className="text-[13px] text-ink-2 mt-1">
            Drafts publish one by one — or select a batch and publish them together.
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-2 h-9 px-4 rounded-[8px] bg-forest text-paper text-[13px] hover:bg-forest-deep"
        >
          <Plus size={14} /> New article
        </Link>
      </div>
      <ArticlesTable rows={rows} />
    </div>
  );
}
