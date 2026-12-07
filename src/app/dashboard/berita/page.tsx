import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { NewsManager } from "@/components/features/news-manager";
import type { NewsArticle, NewsCategory } from "@/types/database";

export const metadata = {
  title: "Berita Dojo",
};

export default async function AdminNewsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [articlesRes, categoriesRes] = await Promise.all([
    supabase
      .from("news")
      .select("*, news_categories(*)")
      .order("created_at", { ascending: false }),
    supabase.from("news_categories").select("*").order("name"),
  ]);

  return (
    <NewsManager
      articles={(articlesRes.data as unknown as NewsArticle[]) ?? []}
      categories={(categoriesRes.data as unknown as NewsCategory[]) ?? []}
    />
  );
}
