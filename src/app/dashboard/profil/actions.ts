"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireAuth } from "@/lib/auth/session";
import { changePasswordSchema, updateProfileSchema } from "@/lib/validators/content";

export interface ProfileActionResult {
  error?: string;
  success?: string;
}

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export async function updateProfileAction(
  formData: FormData
): Promise<ProfileActionResult> {
  const ctx = await requireAuth();

  const parsed = updateProfileSchema.safeParse({
    full_name: String(formData.get("full_name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    address: String(formData.get("address") ?? ""),
    emergency_contact: String(formData.get("emergency_contact") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data profil tidak valid." };
  }

  const supabase = await createClient();
  let avatarUrl = ctx.profile.avatar_url;

  const avatarFile = formData.get("avatar") as File | null;
  if (avatarFile && avatarFile.size > 0) {
    if (!ALLOWED_AVATAR_TYPES.includes(avatarFile.type)) {
      return { error: "Format foto profil harus JPG, PNG, atau WebP." };
    }
    if (avatarFile.size > MAX_AVATAR_BYTES) {
      return { error: "Ukuran foto profil maksimal 2 MB." };
    }

    const ext = avatarFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${ctx.userId}/avatar-${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from("avatars")
      .upload(path, avatarFile, { contentType: avatarFile.type, upsert: true });

    if (uploadErr) {
      return { error: `Gagal mengunggah foto profil: ${uploadErr.message}` };
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    avatarUrl = data.publicUrl;
  }

  const { error: profileErr } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      phone: parsed.data.phone || null,
      avatar_url: avatarUrl,
    })
    .eq("id", ctx.userId);

  if (profileErr) return { error: profileErr.message };

  if (ctx.member) {
    await supabase
      .from("members")
      .update({
        full_name: parsed.data.full_name,
        phone: parsed.data.phone || null,
        address: parsed.data.address || null,
        emergency_contact: parsed.data.emergency_contact || null,
        photo_url: avatarUrl,
      })
      .eq("id", ctx.member.id);
  }

  await logActivity({
    actorId: ctx.userId,
    action: "profile.update",
    entityType: "profiles",
    entityId: ctx.userId,
  });

  revalidatePath("/dashboard/profil");
  revalidatePath("/member/profil");
  revalidatePath("/member/dashboard");
  return { success: "Profil berhasil diperbarui." };
}

export async function changePasswordAction(
  formData: FormData
): Promise<ProfileActionResult> {
  const ctx = await requireAuth();

  const parsed = changePasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirm_password: String(formData.get("confirm_password") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Password baru tidak valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "profile.change_password",
    entityType: "profiles",
    entityId: ctx.userId,
  });

  return { success: "Password akun berhasil diubah." };
}
