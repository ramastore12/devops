"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireAdmin } from "@/lib/auth/session";
import { sanitizeHtmlContent, stripHtmlToText } from "@/lib/security/sanitize";
import { newsSchema } from "@/lib/validators/content";
import { slugify } from "@/lib/utils";

export interface NewsActionResult {
  error?: string;
  success?: string;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_NEWS_IMAGE_BYTES = 4 * 1024 * 1024;

async function uploadNewsThumbnail(file: File | null): Promise<{ url?: string; error?: string }> {
  if (!file || file.size === 0) return {};

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { error: "Format thumbnail harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_NEWS_IMAGE_BYTES) {
    return { error: "Ukuran thumbnail maksimal 4 MB." };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `thumbnails/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const supabase = await createClient();
  const { error } = await supabase.storage.from("news-media").upload(filePath, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    return { error: `Gagal mengunggah thumbnail: ${error.message}` };
  }

  const { data } = supabase.storage.from("news-media").getPublicUrl(filePath);
  return { url: data.publicUrl };
}

export async function saveNewsAction(
  formData: FormData,
  editingId?: string
): Promise<NewsActionResult> {
  const ctx = await requireAdmin();

  const rawContent = String(formData.get("content") ?? "");
  const cleanContent = sanitizeHtmlContent(rawContent);
  const plainText = stripHtmlToText(cleanContent);

  const parsed = newsSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    category_id: String(formData.get("category_id") ?? ""),
    excerpt: String(formData.get("excerpt") ?? ""),
    content: plainText.length >= 20 ? cleanContent : plainText,
    status: String(formData.get("status") ?? "draft"),
    is_featured: formData.get("is_featured") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data berita tidak valid." };
  }

  const file = formData.get("thumbnail") as File | null;
  const upload = await uploadNewsThumbnail(file);
  if (upload.error) return { error: upload.error };

  const existingThumb = String(formData.get("existing_thumbnail") ?? "");
  const thumbnailUrl = upload.url ?? (existingThumb || "/img/dojo-training.jpg");
  const excerpt =
    parsed.data.excerpt || (plainText.length > 160 ? `${plainText.slice(0, 157)}...` : plainText);

  const supabase = await createClient();
  const publishedAt = parsed.data.status === "published" ? new Date().toISOString() : null;

  if (editingId) {
    const { error } = await supabase
      .from("news")
      .update({
        title: parsed.data.title,
        category_id: parsed.data.category_id || null,
        excerpt,
        content: cleanContent,
        thumbnail_url: thumbnailUrl,
        status: parsed.data.status,
        is_featured: parsed.data.is_featured,
        published_at: publishedAt,
      })
      .eq("id", editingId);

    if (error) return { error: error.message };

    await logActivity({
      actorId: ctx.userId,
      action: "news.update",
      entityType: "news",
      entityId: editingId,
      metadata: { title: parsed.data.title, status: parsed.data.status },
    });
  } else {
    const baseSlug = slugify(parsed.data.title);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const { data, error } = await supabase
      .from("news")
      .insert({
        author_id: ctx.userId,
        title: parsed.data.title,
        slug: uniqueSlug,
        category_id: parsed.data.category_id || null,
        excerpt,
        content: cleanContent,
        thumbnail_url: thumbnailUrl,
        status: parsed.data.status,
        is_featured: parsed.data.is_featured,
        published_at: publishedAt,
      })
      .select("id")
      .single();

    if (error) return { error: error.message };

    await logActivity({
      actorId: ctx.userId,
      action: "news.create",
      entityType: "news",
      entityId: data?.id,
      metadata: { title: parsed.data.title, status: parsed.data.status },
    });
  }

  revalidatePath("/dashboard/berita");
  revalidatePath("/berita");
  revalidatePath("/member/berita");
  revalidatePath("/");
  return {
    success: editingId ? "Berita berhasil diperbarui." : "Berita baru berhasil disimpan.",
  };
}

export async function deleteNewsAction(newsId: string): Promise<NewsActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.from("news").delete().eq("id", newsId);
  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "news.delete",
    entityType: "news",
    entityId: newsId,
  });

  revalidatePath("/dashboard/berita");
  revalidatePath("/berita");
  revalidatePath("/member/berita");
  revalidatePath("/");
  return { success: "Berita berhasil dihapus." };
}
