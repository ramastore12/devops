import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { sanitizeHtmlContent } from "@/lib/security/sanitize";
import { Badge } from "@/components/ui/badge";
import { DojoImage } from "@/components/ui/dojo-image";
import type { NewsArticle } from "@/types/database";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("news")
    .select("*, news_categories(*), profiles(id, full_name, avatar_url)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  const article = data as unknown as NewsArticle | null;
  if (!article) {
    notFound();
  }

  const { data: relatedData } = await supabase
    .from("news")
    .select("id, title, slug, thumbnail_url, published_at")
    .eq("status", "published")
    .neq("id", article.id)
    .order("published_at", { ascending: false })
    .limit(3);

  const safeHtml = sanitizeHtmlContent(article.content);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/berita"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 transition hover:text-dojo-navy-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Portal Berita
      </Link>

      <header className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="red">{article.news_categories?.name ?? "Info Dojo"}</Badge>
          {article.is_featured ? <Badge variant="navy">Berita Unggulan</Badge> : null}
        </div>

        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-dojo-navy-950 sm:text-4xl">
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" />
            {article.profiles?.full_name ?? "Redaksi SMART DOJO"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {format(new Date(article.published_at ?? article.created_at), "dd MMMM yyyy", {
              locale: localeId,
            })}
          </span>
        </div>
      </header>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl bg-dojo-navy-900 shadow-card">
        <DojoImage
          src={article.thumbnail_url || "/img/dojo-training.jpg"}
          alt={article.title}
          fill
          priority
          className="object-cover"
        />
      </div>

      <div
        className="prose prose-slate mt-8 max-w-none prose-headings:font-extrabold prose-headings:text-dojo-navy-950 prose-a:text-dojo-red-600"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />

      {(relatedData ?? []).length > 0 ? (
        <section className="mt-14 border-t border-dojo-border pt-10">
          <h2 className="text-lg font-extrabold text-dojo-navy-950">Berita Lainnya</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {(relatedData ?? []).map((rel) => (
              <Link
                key={rel.id}
                href={`/berita/${rel.slug}`}
                className="group overflow-hidden rounded-2xl border border-dojo-border bg-white shadow-sm transition hover:shadow-card"
              >
                <div className="relative aspect-[16/9] bg-dojo-navy-900">
                  <DojoImage
                    src={rel.thumbnail_url || "/img/dojo-training.jpg"}
                    alt={rel.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-3.5">
                  <p className="line-clamp-2 text-sm font-bold text-dojo-navy-950 group-hover:text-dojo-red-600">
                    {rel.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
