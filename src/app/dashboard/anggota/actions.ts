"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireAdmin } from "@/lib/auth/session";
import { memberSchema } from "@/lib/validators/admin";

export interface MemberActionResult {
  error?: string;
  success?: string;
}

export async function createMemberAction(formData: FormData): Promise<MemberActionResult> {
  const ctx = await requireAdmin();

  const parsed = memberSchema.safeParse({
    full_name: String(formData.get("full_name") ?? ""),
    gender: String(formData.get("gender") ?? "L"),
    phone: String(formData.get("phone") ?? ""),
    address: String(formData.get("address") ?? ""),
    date_of_birth: String(formData.get("date_of_birth") ?? ""),
    join_date: String(formData.get("join_date") ?? new Date().toISOString().slice(0, 10)),
    martial_art_id: String(formData.get("martial_art_id") ?? ""),
    belt_level: String(formData.get("belt_level") ?? "Sabuk Putih"),
    status: String(formData.get("status") ?? "active"),
    emergency_contact: String(formData.get("emergency_contact") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data anggota tidak valid." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .insert({
      full_name: parsed.data.full_name,
      gender: parsed.data.gender,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      date_of_birth: parsed.data.date_of_birth || null,
      join_date: parsed.data.join_date,
      martial_art_id: parsed.data.martial_art_id || null,
      belt_level: parsed.data.belt_level,
      status: parsed.data.status,
      emergency_contact: parsed.data.emergency_contact || null,
    })
    .select("id, member_code")
    .single();

  if (error) {
    return { error: `Gagal menambah anggota: ${error.message}` };
  }

  const classIds = formData.getAll("class_ids").map(String).filter(Boolean);
  if (classIds.length > 0 && data) {
    await supabase.from("class_members").insert(
      classIds.map((classId) => ({
        class_id: classId,
        member_id: data.id,
      }))
    );
  }

  await logActivity({
    actorId: ctx.userId,
    action: "member.create",
    entityType: "members",
    entityId: data?.id,
    metadata: { member_code: data?.member_code, full_name: parsed.data.full_name },
  });

  revalidatePath("/dashboard/anggota");
  revalidatePath("/dashboard");
  return { success: `Anggota ${parsed.data.full_name} (${data?.member_code}) berhasil ditambahkan.` };
}

export async function updateMemberAction(
  memberId: string,
  formData: FormData
): Promise<MemberActionResult> {
  const ctx = await requireAdmin();

  const parsed = memberSchema.safeParse({
    full_name: String(formData.get("full_name") ?? ""),
    gender: String(formData.get("gender") ?? "L"),
    phone: String(formData.get("phone") ?? ""),
    address: String(formData.get("address") ?? ""),
    date_of_birth: String(formData.get("date_of_birth") ?? ""),
    join_date: String(formData.get("join_date") ?? new Date().toISOString().slice(0, 10)),
    martial_art_id: String(formData.get("martial_art_id") ?? ""),
    belt_level: String(formData.get("belt_level") ?? "Sabuk Putih"),
    status: String(formData.get("status") ?? "active"),
    emergency_contact: String(formData.get("emergency_contact") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data anggota tidak valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("members")
    .update({
      full_name: parsed.data.full_name,
      gender: parsed.data.gender,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      date_of_birth: parsed.data.date_of_birth || null,
      join_date: parsed.data.join_date,
      martial_art_id: parsed.data.martial_art_id || null,
      belt_level: parsed.data.belt_level,
      status: parsed.data.status,
      emergency_contact: parsed.data.emergency_contact || null,
    })
    .eq("id", memberId);

  if (error) {
    return { error: `Gagal memperbarui anggota: ${error.message}` };
  }

  const classIds = formData.getAll("class_ids").map(String).filter(Boolean);
  await supabase.from("class_members").delete().eq("member_id", memberId);
  if (classIds.length > 0) {
    await supabase.from("class_members").insert(
      classIds.map((classId) => ({
        class_id: classId,
        member_id: memberId,
      }))
    );
  }

  await logActivity({
    actorId: ctx.userId,
    action: "member.update",
    entityType: "members",
    entityId: memberId,
    metadata: { full_name: parsed.data.full_name, status: parsed.data.status },
  });

  revalidatePath("/dashboard/anggota");
  revalidatePath("/dashboard");
  return { success: "Data anggota berhasil diperbarui." };
}

export async function toggleMemberStatusAction(
  memberId: string,
  nextStatus: "active" | "inactive"
): Promise<MemberActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("members")
    .update({ status: nextStatus })
    .eq("id", memberId);

  if (error) {
    return { error: error.message };
  }

  await logActivity({
    actorId: ctx.userId,
    action: "member.status_change",
    entityType: "members",
    entityId: memberId,
    metadata: { status: nextStatus },
  });

  revalidatePath("/dashboard/anggota");
  revalidatePath("/dashboard");
  return {
    success:
      nextStatus === "active"
        ? "Anggota diaktifkan kembali."
        : "Status anggota diubah menjadi nonaktif.",
  };
}

export async function deleteMemberAction(memberId: string): Promise<MemberActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.from("members").delete().eq("id", memberId);
  if (error) {
    return { error: `Gagal menghapus anggota: ${error.message}` };
  }

  await logActivity({
    actorId: ctx.userId,
    action: "member.delete",
    entityType: "members",
    entityId: memberId,
  });

  revalidatePath("/dashboard/anggota");
  revalidatePath("/dashboard");
  return { success: "Data anggota berhasil dihapus." };
}
