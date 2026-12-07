import Link from "next/link";
import { format } from "date-fns";
import { Newspaper } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireMember } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DojoImage } from "@/components/ui/dojo-image";
import { EmptyState } from "@/components/ui/empty-state";
import type { NewsArticle } from "@/types/database";

export const metadata = {
  title: "Berita Dojo",
};

export default async function MemberNewsPage() {
  await requireMember();
  const supabase = await createClient();

  const { data } = await supabase
    .from("news")
    .select("*, news_categories(*)")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  const articles = (data as unknown as NewsArticle[]) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
          Kabar Perguruan
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
          Berita & Informasi Dojo
        </h1>
      </div>

      {articles.length === 0 ? (
        <EmptyState
          icon={<Newspaper className="h-6 w-6" />}
          title="Belum ada berita tersedia"
          description="Berita dan informasi terbaru dari pengurus dojo akan tampil di sini."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link key={article.id} href={`/berita/${article.slug}`} className="group">
              <Card className="flex h-full flex-col overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-card-hover">
                <div className="relative aspect-[16/9] bg-dojo-navy-900">
                  <DojoImage
                    src={article.thumbnail_url || "/img/dojo-training.jpg"}
                    alt={article.title}
                    fill
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                    <Badge variant="navy">{article.news_categories?.name ?? "Dojo"}</Badge>
                    <span>
                      {format(new Date(article.published_at ?? article.created_at), "dd MMM yyyy")}
                    </span>
                  </div>
                  <h2 className="line-clamp-2 text-base font-bold text-dojo-navy-950 group-hover:text-dojo-red-600">
                    {article.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-gray-500">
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
