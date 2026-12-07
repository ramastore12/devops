"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireMember } from "@/lib/auth/session";

export interface MemberAttendanceResult {
  error?: string;
  success?: string;
}

const checkInSchema = z.object({
  class_schedule_id: z.string().uuid("Sesi jadwal kelas tidak valid."),
  notes: z.string().trim().max(200).optional().or(z.literal("")),
});

export async function memberCheckInAction(
  classScheduleId: string,
  notes = ""
): Promise<MemberAttendanceResult> {
  const ctx = await requireMember();

  if (!ctx.member) {
    return {
      error: "Akun Anda belum terhubung dengan data keanggotaan siswa. Hubungi admin dojo.",
    };
  }
  if (ctx.member.status !== "active") {
    return {
      error: "Status keanggotaan Anda tidak aktif sehingga tidak dapat melakukan absensi.",
    };
  }

  const parsed = checkInSchema.safeParse({
    class_schedule_id: classScheduleId,
    notes,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data absensi tidak valid." };
  }

  const supabase = await createClient();
  // Mengabaikan attendance_date agar database memakai DEFAULT CURRENT_DATE (selaras dengan RLS)
  const { data, error } = await supabase
    .from("attendance")
    .insert({
      member_id: ctx.member.id,
      class_schedule_id: parsed.data.class_schedule_id,
      status: "hadir",
      is_manual: false,
      notes: parsed.data.notes || null,
      recorded_by: ctx.userId,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "Anda sudah melakukan check-in untuk sesi kelas ini hari ini." };
    }
    return { error: `Gagal merekam absensi: ${error.message}` };
  }

  await logActivity({
    actorId: ctx.userId,
    action: "attendance.member_checkin",
    entityType: "attendance",
    entityId: data?.id,
    metadata: { class_schedule_id: classScheduleId },
  });

  revalidatePath("/member/absensi");
  revalidatePath("/member/riwayat-absensi");
  revalidatePath("/member/dashboard");
  revalidatePath("/dashboard/absensi");
  revalidatePath("/dashboard");
  return { success: "Check-in berhasil! Selamat berlatih." };
}

export async function memberCheckOutAction(
  attendanceId: string
): Promise<MemberAttendanceResult> {
  const ctx = await requireMember();
  if (!ctx.member) {
    return { error: "Profil keanggotaan tidak ditemukan." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("attendance")
    .update({ check_out_at: new Date().toISOString() })
    .eq("id", attendanceId)
    .eq("member_id", ctx.member.id)
    .is("check_out_at", null);

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "attendance.member_checkout",
    entityType: "attendance",
    entityId: attendanceId,
  });

  revalidatePath("/member/absensi");
  revalidatePath("/member/riwayat-absensi");
  revalidatePath("/dashboard/absensi");
  return { success: "Check-out latihan berhasil dicatat. Osu!" };
}
