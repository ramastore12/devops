"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Edit3, Megaphone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteAnnouncementAction,
  saveAnnouncementAction,
} from "@/app/dashboard/pengumuman/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { Announcement, AnnouncementPriority } from "@/types/database";

const PRIORITY_BADGE: Record<AnnouncementPriority, { label: string; variant: "navy" | "warning" | "red" }> = {
  normal: { label: "Normal", variant: "navy" },
  important: { label: "Penting", variant: "warning" },
  urgent: { label: "Mendesak", variant: "red" },
};

export function AnnouncementsManager({ items }: { items: Announcement[] }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Announcement | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await saveAnnouncementAction(new FormData(e.currentTarget), editing?.id);
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setOpen(false);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Broadcast Dojo
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Pengumuman Cepat
          </h1>
          <p className="text-sm text-gray-500">
            Pengumuman aktif otomatis muncul di bagian atas dashboard seluruh anggota.
          </p>
        </div>

        <Button
          variant="accent"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Buat Pengumuman
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="h-6 w-6" />}
          title="Belum ada pengumuman"
          description="Buat pengumuman perubahan jadwal, libur latihan, atau persiapan pertandingan."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const pr = PRIORITY_BADGE[item.priority];
            return (
              <Card key={item.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={pr.variant}>{pr.label}</Badge>
                    <Badge variant={item.is_active ? "success" : "muted"}>
                      {item.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setEditing(item);
                        setOpen(true);
                      }}
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-dojo-red-600"
                      onClick={async () => {
                        if (!window.confirm("Hapus pengumuman ini?")) return;
                        const res = await deleteAnnouncementAction(item.id);
                        if (res.error) toast.error(res.error);
                        else {
                          toast.success(res.success);
                          router.refresh();
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <h3 className="mt-3 text-base font-bold text-dojo-navy-950">{item.title}</h3>
                <p className="mt-1.5 whitespace-pre-line text-sm text-gray-600">{item.content}</p>
                <div className="mt-4 flex items-center justify-between border-t border-dojo-border pt-3 text-xs text-gray-400">
                  <span>Dibuat {format(new Date(item.created_at), "dd/MM/yyyy HH:mm")}</span>
                  <span>
                    {item.expires_at
                      ? `Berakhir ${format(new Date(item.expires_at), "dd/MM/yyyy")}`
                      : "Tanpa batas waktu"}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit Pengumuman" : "Buat Pengumuman Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="title" label="Judul Pengumuman" defaultValue={editing?.title ?? ""} required />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Isi Pengumuman
            </label>
            <textarea
              name="content"
              rows={4}
              defaultValue={editing?.content ?? ""}
              required
              className="w-full rounded-xl border border-dojo-border bg-white p-3.5 text-sm focus:border-dojo-navy-900 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Prioritas
              </label>
              <select
                name="priority"
                defaultValue={editing?.priority ?? "normal"}
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="normal">Normal</option>
                <option value="important">Penting</option>
                <option value="urgent">Mendesak</option>
              </select>
            </div>

            <Input
              name="expires_at"
              type="date"
              label="Tanggal Berakhir (Opsional)"
              defaultValue={editing?.expires_at ? editing.expires_at.slice(0, 10) : ""}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-dojo-navy-950">
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={editing ? editing.is_active : true}
              className="h-4 w-4 rounded border-gray-300"
            />
            Aktifkan & tampilkan di dashboard anggota
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="accent" loading={submitting}>
              Simpan Pengumuman
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
