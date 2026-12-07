import Link from "next/link";
import { format } from "date-fns";
import { Newspaper, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DojoImage } from "@/components/ui/dojo-image";
import { EmptyState } from "@/components/ui/empty-state";
import type { NewsArticle, NewsCategory } from "@/types/database";

export const metadata = {
  title: "Berita & Artikel",
};

export default async function PublicNewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const categorySlug = typeof sp.kategori === "string" ? sp.kategori : "";

  const supabase = await createClient();

  const [categoriesRes, newsRes] = await Promise.all([
    supabase.from("news_categories").select("*").order("name"),
    supabase
      .from("news")
      .select("*, news_categories(*)")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false }),
  ]);

  const categories = (categoriesRes.data as unknown as NewsCategory[]) ?? [];
  let articles = (newsRes.data as unknown as NewsArticle[]) ?? [];

  if (categorySlug) {
    articles = articles.filter((a) => a.news_categories?.slug === categorySlug);
  }
  if (q) {
    const lower = q.toLowerCase();
    articles = articles.filter(
      (a) =>
        a.title.toLowerCase().includes(lower) ||
        (a.excerpt ?? "").toLowerCase().includes(lower)
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-dojo-red-600">
            Portal Informasi
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-dojo-navy-950">
            Berita &amp; Agenda SMART DOJO
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Informasi resmi kejuaraan, ujian kenaikan tingkat, dan kegiatan perguruan.
          </p>
        </div>

        <form method="GET" className="relative w-full md:w-80">
          {categorySlug ? <input type="hidden" name="kategori" value={categorySlug} /> : null}
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Cari berita lalu Enter..."
            className="h-11 w-full rounded-xl border border-dojo-border bg-white pl-10 pr-4 text-sm focus:border-dojo-navy-900 focus:outline-none"
          />
        </form>
      </div>

      {/* Filter Kategori */}
      <div className="flex flex-wrap gap-2">
        <Link
          href="/berita"
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
            !categorySlug
              ? "bg-dojo-navy-900 text-white"
              : "border border-dojo-border bg-white text-gray-600 hover:bg-gray-50"
          }`}
        >
          Semua Kategori
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/berita?kategori=${cat.slug}`}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              categorySlug === cat.slug
                ? "bg-dojo-red-600 text-white"
                : "border border-dojo-border bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {articles.length === 0 ? (
        <EmptyState
          icon={<Newspaper className="h-6 w-6" />}
          title="Berita tidak ditemukan"
          description="Coba kata kunci lain atau lihat seluruh kategori berita dojo."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link key={article.id} href={`/berita/${article.slug}`} className="group">
              <Card className="flex h-full flex-col overflow-hidden transition group-hover:-translate-y-1 group-hover:shadow-card-hover">
                <div className="relative aspect-[16/9] bg-dojo-navy-900">
                  <DojoImage
                    src={article.thumbnail_url || "/img/dojo-training.jpg"}
                    alt={article.title}
                    fill
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                  {article.is_featured ? (
                    <div className="absolute left-3 top-3">
                      <Badge variant="red">Unggulan</Badge>
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                    <Badge variant="navy">{article.news_categories?.name ?? "Dojo"}</Badge>
                    <span>
                      {format(
                        new Date(article.published_at ?? article.created_at),
                        "dd MMM yyyy"
                      )}
                    </span>
                  </div>
                  <h2 className="line-clamp-2 text-lg font-extrabold text-dojo-navy-950 group-hover:text-dojo-red-600">
                    {article.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-gray-600">
                    {article.excerpt}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
