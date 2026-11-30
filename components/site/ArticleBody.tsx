"use client";

import { useEffect, useRef, useState } from "react";

type Ref = { title: string; org: string; url: string; note?: string };
type Toc = { id: string; text: string }[];

export function ArticleBody({
  html,
  references,
  toc,
}: {
  html: string;
  references: Ref[];
  toc: Toc;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [cite, setCite] = useState<{ idx: number; top: number; left: number } | null>(null);

  // Highlight the TOC entry for the heading currently in view (read-only DOM access).
  useEffect(() => {
    if (!body.current) return;
    const headings = Array.from(body.current.querySelectorAll("h2[id]"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveId(e.target.id);
        });
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );
    headings.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [html]);

  // Close the citation popover on outside click or Escape.
  useEffect(() => {
    if (!cite) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".pf-pop") && !t.closest("button[data-cite]")) setCite(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCite(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [cite]);

  // Event delegation: citation buttons live inside server-rendered HTML.
  const onBodyClick = (e: React.MouseEvent) => {
    const btn = (e.target as HTMLElement).closest("button[data-cite]") as HTMLElement | null;
    if (!btn || !wrap.current) return;
    e.preventDefault();
    const idx = Number(btn.dataset.cite || "0") - 1;
    if (!references[idx]) return;
    if (cite?.idx === idx) return setCite(null);
    const b = btn.getBoundingClientRect();
    const w = wrap.current.getBoundingClientRect();
    const maxLeft = Math.max(0, w.width - 320);
    setCite({ idx, top: b.bottom - w.top + 8, left: Math.min(Math.max(0, b.left - w.left - 8), maxLeft) });
  };

  const active = cite ? references[cite.idx] : null;
  const safeUrl = active && /^https?:\/\//i.test(active.url) ? active.url : null;

  return (
    <div className="grid lg:grid-cols-[200px_1fr] gap-12">
      <aside className="hidden lg:block">
        <div className="sticky top-28">
          <p className="text-[11px] uppercase tracking-[0.18em] text-ink-2 mb-4">On this page</p>
          <ul className="space-y-2.5 text-[13px] leading-snug border-l border-rule">
            {toc.map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  className={`block pl-4 -ml-px border-l transition-colors ${
                    activeId === t.id
                      ? "border-forest text-forest"
                      : "border-transparent text-ink-2 hover:text-forest"
                  }`}
                >
                  {t.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div ref={wrap} className="relative min-w-0">
        <div
          ref={body}
          onClick={onBodyClick}
          className="prose-paper max-w-prose"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {cite && active && (
          <div
            role="dialog"
            aria-label={`Source ${cite.idx + 1}`}
            className="pf-pop absolute z-30 w-80 max-w-[80vw] p-4 rounded-card bg-paper border border-rule shadow-card-hover text-[13px] leading-relaxed font-sans text-ink"
            style={{ top: cite.top, left: cite.left }}
          >
            <span className="block text-[11px] uppercase tracking-[0.16em] text-sage mb-1.5">
              Source {cite.idx + 1}
            </span>
            <span className="block font-medium text-ink mb-1">{active.title}</span>
            <span className="block text-ink-2 mb-2">{active.org}</span>
            {safeUrl && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-forest underline text-[12px]"
              >
                Open source ↗
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
