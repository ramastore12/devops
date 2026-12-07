"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireSuperAdmin } from "@/lib/auth/session";
import { createStaffSchema, martialArtSchema } from "@/lib/validators/content";
import { slugify } from "@/lib/utils";
import type { RoleName } from "@/types/database";

export interface SettingsActionResult {
  error?: string;
  success?: string;
}

export async function createStaffAccountAction(
  formData: FormData
): Promise<SettingsActionResult> {
  const ctx = await requireSuperAdmin();

  const parsed = createStaffSchema.safeParse({
    full_name: String(formData.get("full_name") ?? ""),
    email: String(formData.get("email") ?? "").toLowerCase(),
    phone: String(formData.get("phone") ?? ""),
    role_name: String(formData.get("role_name") ?? "admin"),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data akun pengurus tidak valid." };
  }

  const adminClient = createAdminClient();
  const { data: targetRole, error: roleError } = await adminClient
    .from("roles")
    .select("id")
    .eq("name", parsed.data.role_name)
    .single();

  if (roleError || !targetRole) {
    return { error: "Role target tidak ditemukan di database." };
  }

  const { data: created, error: createError } = await adminClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      full_name: parsed.data.full_name,
      phone: parsed.data.phone || null,
      skip_member_record: "true",
    },
  });

  if (createError || !created.user) {
    return { error: createError?.message ?? "Gagal membuat akun baru." };
  }

  const { error: updateRoleErr } = await adminClient
    .from("profiles")
    .update({ role_id: targetRole.id })
    .eq("id", created.user.id);

  if (updateRoleErr) {
    return { error: `Akun terbuat tetapi gagal menetapkan role: ${updateRoleErr.message}` };
  }

  await logActivity({
    actorId: ctx.userId,
    action: "staff.create",
    entityType: "profiles",
    entityId: created.user.id,
    metadata: { email: parsed.data.email, role: parsed.data.role_name },
  });

  revalidatePath("/dashboard/pengaturan");
  return { success: `Akun ${parsed.data.full_name} (${parsed.data.role_name}) berhasil dibuat.` };
}

export async function updateUserRoleAction(
  profileId: string,
  nextRole: RoleName
): Promise<SettingsActionResult> {
  const ctx = await requireSuperAdmin();
  if (profileId === ctx.userId) {
    return { error: "Anda tidak dapat mengubah role akun Anda sendiri." };
  }

  const supabase = await createClient();
  const { data: roleRow } = await supabase
    .from("roles")
    .select("id")
    .eq("name", nextRole)
    .single();

  if (!roleRow) return { error: "Role tidak valid." };

  const { error } = await supabase
    .from("profiles")
    .update({ role_id: roleRow.id })
    .eq("id", profileId);

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "staff.role_update",
    entityType: "profiles",
    entityId: profileId,
    metadata: { nextRole },
  });

  revalidatePath("/dashboard/pengaturan");
  return { success: "Role pengguna berhasil diperbarui." };
}

export async function toggleAccountActiveAction(
  profileId: string,
  nextActive: boolean
): Promise<SettingsActionResult> {
  const ctx = await requireSuperAdmin();
  if (profileId === ctx.userId) {
    return { error: "Anda tidak dapat menonaktifkan akun Anda sendiri." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ is_active: nextActive })
    .eq("id", profileId);

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "staff.toggle_active",
    entityType: "profiles",
    entityId: profileId,
    metadata: { is_active: nextActive },
  });

  revalidatePath("/dashboard/pengaturan");
  return { success: nextActive ? "Akun diaktifkan." : "Akun dinonaktifkan." };
}

export async function createMartialArtAction(
  formData: FormData
): Promise<SettingsActionResult> {
  const ctx = await requireSuperAdmin();

  const parsed = martialArtSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    image_path: String(formData.get("image_path") ?? "/img/martial-arts.jpg"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data cabang bela diri tidak valid." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("martial_arts")
    .insert({
      name: parsed.data.name,
      slug: slugify(parsed.data.name),
      description: parsed.data.description || null,
      image_path: parsed.data.image_path,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "martial_art.create",
    entityType: "martial_arts",
    entityId: data?.id,
  });

  revalidatePath("/dashboard/pengaturan");
  revalidatePath("/");
  return { success: `Cabang ${parsed.data.name} berhasil ditambahkan.` };
}
