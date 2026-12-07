"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireAdmin } from "@/lib/auth/session";
import { announcementSchema } from "@/lib/validators/content";

export interface AnnouncementActionResult {
  error?: string;
  success?: string;
}

export async function saveAnnouncementAction(
  formData: FormData,
  editingId?: string
): Promise<AnnouncementActionResult> {
  const ctx = await requireAdmin();

  const parsed = announcementSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    content: String(formData.get("content") ?? ""),
    priority: String(formData.get("priority") ?? "normal"),
    is_active: formData.get("is_active") === "on",
    expires_at: String(formData.get("expires_at") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data pengumuman tidak valid." };
  }

  const supabase = await createClient();
  const payload = {
    title: parsed.data.title,
    content: parsed.data.content,
    priority: parsed.data.priority,
    is_active: parsed.data.is_active,
    expires_at: parsed.data.expires_at ? new Date(parsed.data.expires_at).toISOString() : null,
  };

  if (editingId) {
    const { error } = await supabase
      .from("announcements")
      .update(payload)
      .eq("id", editingId);
    if (error) return { error: error.message };

    await logActivity({
      actorId: ctx.userId,
      action: "announcement.update",
      entityType: "announcements",
      entityId: editingId,
    });
  } else {
    const { data, error } = await supabase
      .from("announcements")
      .insert({ ...payload, author_id: ctx.userId })
      .select("id")
      .single();
    if (error) return { error: error.message };

    await logActivity({
      actorId: ctx.userId,
      action: "announcement.create",
      entityType: "announcements",
      entityId: data?.id,
    });
  }

  revalidatePath("/dashboard/pengumuman");
  revalidatePath("/member/dashboard");
  return { success: "Pengumuman berhasil disimpan." };
}

export async function deleteAnnouncementAction(id: string): Promise<AnnouncementActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "announcement.delete",
    entityType: "announcements",
    entityId: id,
  });

  revalidatePath("/dashboard/pengumuman");
  revalidatePath("/member/dashboard");
  return { success: "Pengumuman dihapus." };
}
