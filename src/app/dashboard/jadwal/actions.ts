"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireAdmin } from "@/lib/auth/session";
import { dojoClassSchema, scheduleSchema } from "@/lib/validators/content";

export interface ScheduleActionResult {
  error?: string;
  success?: string;
}

export async function saveClassAction(
  formData: FormData,
  editingId?: string
): Promise<ScheduleActionResult> {
  const ctx = await requireAdmin();

  const parsed = dojoClassSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    martial_art_id: String(formData.get("martial_art_id") ?? ""),
    instructor_name: String(formData.get("instructor_name") ?? ""),
    location: String(formData.get("location") ?? ""),
    capacity: formData.get("capacity"),
    description: String(formData.get("description") ?? ""),
    status: String(formData.get("status") ?? "active"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data kelas tidak valid." };
  }

  const supabase = await createClient();

  if (editingId) {
    const { error } = await supabase
      .from("classes")
      .update({
        ...parsed.data,
        description: parsed.data.description || null,
      })
      .eq("id", editingId);
    if (error) return { error: error.message };

    await logActivity({
      actorId: ctx.userId,
      action: "class.update",
      entityType: "classes",
      entityId: editingId,
    });
  } else {
    const { data, error } = await supabase
      .from("classes")
      .insert({
        ...parsed.data,
        description: parsed.data.description || null,
      })
      .select("id")
      .single();
    if (error) return { error: error.message };

    await logActivity({
      actorId: ctx.userId,
      action: "class.create",
      entityType: "classes",
      entityId: data?.id,
    });
  }

  revalidatePath("/dashboard/jadwal");
  revalidatePath("/jadwal");
  revalidatePath("/member/jadwal");
  revalidatePath("/");
  return { success: editingId ? "Data kelas diperbarui." : "Kelas baru ditambahkan." };
}

export async function deleteClassAction(id: string): Promise<ScheduleActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) return { error: `Gagal menghapus kelas: ${error.message}` };

  await logActivity({
    actorId: ctx.userId,
    action: "class.delete",
    entityType: "classes",
    entityId: id,
  });

  revalidatePath("/dashboard/jadwal");
  revalidatePath("/jadwal");
  revalidatePath("/member/jadwal");
  return { success: "Kelas dihapus." };
}

export async function saveScheduleAction(
  formData: FormData,
  editingId?: string
): Promise<ScheduleActionResult> {
  const ctx = await requireAdmin();

  const parsed = scheduleSchema.safeParse({
    class_id: String(formData.get("class_id") ?? ""),
    day_of_week: formData.get("day_of_week"),
    start_time: String(formData.get("start_time") ?? ""),
    end_time: String(formData.get("end_time") ?? ""),
    location_override: String(formData.get("location_override") ?? ""),
    is_active: formData.get("is_active") !== "off",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data jadwal tidak valid." };
  }

  const supabase = await createClient();
  const payload = {
    class_id: parsed.data.class_id,
    day_of_week: parsed.data.day_of_week,
    start_time: parsed.data.start_time,
    end_time: parsed.data.end_time,
    location_override: parsed.data.location_override || null,
    is_active: parsed.data.is_active,
  };

  if (editingId) {
    const { error } = await supabase
      .from("class_schedules")
      .update(payload)
      .eq("id", editingId);
    if (error) return { error: error.message };

    await logActivity({
      actorId: ctx.userId,
      action: "schedule.update",
      entityType: "class_schedules",
      entityId: editingId,
    });
  } else {
    const { data, error } = await supabase
      .from("class_schedules")
      .insert(payload)
      .select("id")
      .single();
    if (error) return { error: error.message };

    await logActivity({
      actorId: ctx.userId,
      action: "schedule.create",
      entityType: "class_schedules",
      entityId: data?.id,
    });
  }

  revalidatePath("/dashboard/jadwal");
  revalidatePath("/jadwal");
  revalidatePath("/member/jadwal");
  revalidatePath("/dashboard");
  return { success: editingId ? "Jadwal diperbarui." : "Jadwal latihan ditambahkan." };
}

export async function deleteScheduleAction(id: string): Promise<ScheduleActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.from("class_schedules").delete().eq("id", id);
  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "schedule.delete",
    entityType: "class_schedules",
    entityId: id,
  });

  revalidatePath("/dashboard/jadwal");
  revalidatePath("/jadwal");
  revalidatePath("/member/jadwal");
  return { success: "Jadwal sesi dihapus." };
}
