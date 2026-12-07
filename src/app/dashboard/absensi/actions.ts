"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireAdmin } from "@/lib/auth/session";
import { correctAttendanceSchema, manualAttendanceSchema } from "@/lib/validators/admin";

export interface AttendanceActionResult {
  error?: string;
  success?: string;
}

export async function recordManualAttendanceAction(
  formData: FormData
): Promise<AttendanceActionResult> {
  const ctx = await requireAdmin();

  const parsed = manualAttendanceSchema.safeParse({
    member_id: String(formData.get("member_id") ?? ""),
    class_schedule_id: String(formData.get("class_schedule_id") ?? ""),
    attendance_date: String(formData.get("attendance_date") ?? ""),
    status: String(formData.get("status") ?? "hadir"),
    notes: String(formData.get("notes") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data absensi manual tidak valid." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("attendance")
    .insert({
      member_id: parsed.data.member_id,
      class_schedule_id: parsed.data.class_schedule_id,
      attendance_date: parsed.data.attendance_date,
      status: parsed.data.status,
      is_manual: true,
      notes: parsed.data.notes,
      recorded_by: ctx.userId,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        error:
          "Absensi anggota pada sesi kelas dan tanggal tersebut sudah tercatat. Gunakan fitur Koreksi jika ingin mengubah status.",
      };
    }
    return { error: error.message };
  }

  await logActivity({
    actorId: ctx.userId,
    action: "attendance.manual_record",
    entityType: "attendance",
    entityId: data?.id,
    metadata: parsed.data,
  });

  revalidatePath("/dashboard/absensi");
  revalidatePath("/dashboard");
  return { success: "Absensi manual berhasil dicatat." };
}

export async function correctAttendanceAction(
  formData: FormData
): Promise<AttendanceActionResult> {
  const ctx = await requireAdmin();

  const parsed = correctAttendanceSchema.safeParse({
    attendance_id: String(formData.get("attendance_id") ?? ""),
    status: String(formData.get("status") ?? "hadir"),
    correction_reason: String(formData.get("correction_reason") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data koreksi tidak valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("attendance")
    .update({
      status: parsed.data.status,
      corrected_by: ctx.userId,
      correction_reason: parsed.data.correction_reason,
    })
    .eq("id", parsed.data.attendance_id);

  if (error) {
    return { error: error.message };
  }

  await logActivity({
    actorId: ctx.userId,
    action: "attendance.correction",
    entityType: "attendance",
    entityId: parsed.data.attendance_id,
    metadata: {
      new_status: parsed.data.status,
      reason: parsed.data.correction_reason,
    },
  });

  revalidatePath("/dashboard/absensi");
  revalidatePath("/dashboard");
  return { success: "Status absensi berhasil dikoreksi dan dicatat pada audit trail." };
}

export async function adminCheckoutAttendanceAction(
  attendanceId: string
): Promise<AttendanceActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("attendance")
    .update({ check_out_at: new Date().toISOString() })
    .eq("id", attendanceId);

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "attendance.checkout",
    entityType: "attendance",
    entityId: attendanceId,
  });

  revalidatePath("/dashboard/absensi");
  return { success: "Waktu check-out berhasil direkam." };
}
