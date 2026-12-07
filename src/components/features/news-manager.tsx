"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Edit3, ExternalLink, Newspaper, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteNewsAction, saveNewsAction } from "@/app/dashboard/berita/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DojoImage } from "@/components/ui/dojo-image";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import type { NewsArticle, NewsCategory } from "@/types/database";

interface NewsManagerProps {
  articles: NewsArticle[];
  categories: NewsCategory[];
}

export function NewsManager({ articles, categories }: NewsManagerProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<NewsArticle | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [filterStatus, setFilterStatus] = React.useState<string>("");

  const filtered = articles.filter((a) => (!filterStatus ? true : a.status === filterStatus));

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(article: NewsArticle) {
    setEditing(article);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await saveNewsAction(new FormData(e.currentTarget), editing?.id);
    setSubmitting(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(res.success);
    setModalOpen(false);
    router.refresh();
  }

  async function handleDelete(article: NewsArticle) {
    if (!window.confirm(`Hapus permanen berita "${article.title}"?`)) return;
    const res = await deleteNewsAction(article.id);
    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Portal Informasi
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Berita & Artikel Dojo
          </h1>
          <p className="text-sm text-gray-500">
            Kelola publikasi berita kejuaraan, ujian kenaikan tingkat, dan edukasi latihan.
          </p>
        </div>

        <Button variant="accent" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Tulis Berita Baru
        </Button>
      </div>

      <div className="flex gap-2">
        {[
          { value: "", label: `Semua (${articles.length})` },
          {
            value: "published",
            label: `Dipublikasikan (${articles.filter((a) => a.status === "published").length})`,
          },
          {
            value: "draft",
            label: `Draft (${articles.filter((a) => a.status === "draft").length})`,
          },
        ].map((btn) => (
          <Button
            key={btn.value}
            size="sm"
            variant={filterStatus === btn.value ? "primary" : "outline"}
            onClick={() => setFilterStatus(btn.value)}
          >
            {btn.label}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Newspaper className="h-6 w-6" />}
          title="Belum ada berita pada kategori ini"
          description="Mulai publikasikan kabar prestasi, jadwal UKT, atau agenda dojo."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Tulis Berita Pertama
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((article) => (
            <Card key={article.id} className="flex flex-col overflow-hidden hover:shadow-card-hover">
              <div className="relative aspect-[16/9] w-full bg-dojo-navy-900">
                <DojoImage
                  src={article.thumbnail_url || "/img/dojo-training.jpg"}
                  alt={article.title}
                  fill
                  className="object-cover"
                  fallbackLabel="SMART DOJO NEWS"
                />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <Badge variant={article.status === "published" ? "success" : "warning"}>
                    {article.status === "published" ? "Published" : "Draft"}
                  </Badge>
                  {article.is_featured ? (
                    <Badge variant="red">
                      <Star className="h-3 w-3 fill-current" />
                      Unggulan
                    </Badge>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                  <span className="font-semibold text-dojo-navy-800">
                    {article.news_categories?.name ?? "Umum"}
                  </span>
                  <span>
                    {format(new Date(article.published_at ?? article.created_at), "dd MMM yyyy")}
                  </span>
                </div>

                <h3 className="line-clamp-2 text-base font-bold text-dojo-navy-950">
                  {article.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-gray-500">
                  {article.excerpt}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-dojo-border pt-3">
                  {article.status === "published" ? (
                    <Link
                      href={`/berita/${article.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-dojo-navy-900 hover:text-dojo-red-600"
                    >
                      Pratinjau
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span className="text-xs text-gray-400">Belum tayang</span>
                  )}

                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(article)}>
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-dojo-red-600 hover:bg-red-50"
                      onClick={() => handleDelete(article)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Berita Dojo" : "Tulis Berita Baru"}
        description="Gambar thumbnail diunggah otomatis ke Supabase Storage (maks. 4 MB)."
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="hidden"
            name="existing_thumbnail"
            value={editing?.thumbnail_url ?? ""}
          />

          <Input
            name="title"
            label="Judul Berita"
            defaultValue={editing?.title ?? ""}
            placeholder="Contoh: Atlet Smart Dojo Raih 5 Medali Emas Kejurda"
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Kategori
              </label>
              <select
                name="category_id"
                defaultValue={editing?.category_id ?? ""}
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="">-- Pilih Kategori --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Status Publikasi
              </label>
              <select
                name="status"
                defaultValue={editing?.status ?? "published"}
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="published">Published (Tampil ke Publik & Anggota)</option>
                <option value="draft">Draft (Hanya Admin)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Upload Thumbnail (JPG / PNG / WebP)
              </label>
              <input
                type="file"
                name="thumbnail"
                accept="image/jpeg,image/png,image/webp"
                className="block w-full rounded-xl border border-dojo-border bg-white px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-dojo-navy-100 file:px-3 file:py-1.5 file:font-semibold file:text-dojo-navy-900"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border border-dojo-border bg-gray-50 px-4 py-3 text-xs font-semibold text-dojo-navy-950">
              <input
                type="checkbox"
                name="is_featured"
                defaultChecked={editing?.is_featured ?? false}
                className="h-4 w-4 rounded border-gray-300 text-dojo-red-600"
              />
              Jadikan Berita Unggulan (Featured)
            </label>
          </div>

          <Input
            name="excerpt"
            label="Ringkasan Singkat (Opsional)"
            defaultValue={editing?.excerpt ?? ""}
            placeholder="Ringkasan 1-2 kalimat untuk kartu berita"
          />

          <RichTextEditor
            key={editing?.id ?? "new-news"}
            name="content"
            initialValue={editing?.content ?? ""}
          />

          <div className="flex justify-end gap-2 border-t border-dojo-border pt-4">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="accent" loading={submitting}>
              {editing ? "Simpan Perubahan" : "Simpan Berita"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
