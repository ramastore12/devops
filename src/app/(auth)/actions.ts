"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { logActivity } from "@/lib/auth/session";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validators/auth";
import type { RoleName } from "@/types/database";

export interface ActionResult {
  error?: string;
  success?: string;
  redirectTo?: string;
}

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function loginAction(formData: FormData): Promise<ActionResult> {
  const ip = await getClientIp();
  const rawEmail = String(formData.get("email") ?? "").toLowerCase();

  const rate = checkRateLimit(`login:${ip}:${rawEmail}`, 10, 60_000);
  if (!rate.allowed) {
    return {
      error: `Terlalu banyak percobaan login. Coba lagi dalam ${rate.retryAfterSec} detik.`,
    };
  }

  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data login tidak valid." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: "Email atau password salah. Silakan periksa kembali." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_active, roles(name)")
    .eq("id", data.user.id)
    .single();

  if (profile && !profile.is_active) {
    await supabase.auth.signOut();
    return { error: "Akun Anda sedang dinonaktifkan. Hubungi pengurus dojo." };
  }

  const roleRelation = profile?.roles as unknown as { name: RoleName } | null;
  const role: RoleName = roleRelation?.name ?? "member";

  await logActivity({
    actorId: data.user.id,
    action: "auth.login",
    entityType: "profiles",
    entityId: data.user.id,
    metadata: { role },
  });

  const redirectTo =
    role === "super_admin" || role === "admin" ? "/dashboard" : "/member/dashboard";

  return { success: "Login berhasil.", redirectTo };
}

export async function registerAction(formData: FormData): Promise<ActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit(`register:${ip}`, 5, 300_000);
  if (!rate.allowed) {
    return {
      error: `Batas pendaftaran tercapai. Coba lagi dalam ${rate.retryAfterSec} detik.`,
    };
  }

  const parsed = registerSchema.safeParse({
    full_name: String(formData.get("full_name") ?? ""),
    email: String(formData.get("email") ?? "").toLowerCase(),
    phone: String(formData.get("phone") ?? ""),
    gender: String(formData.get("gender") ?? "L"),
    password: String(formData.get("password") ?? ""),
    confirm_password: String(formData.get("confirm_password") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid." };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback?next=/member/dashboard`,
      data: {
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
        gender: parsed.data.gender,
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already registered")) {
      return { error: "Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda." };
    }
    return { error: error.message };
  }

  if (data.session) {
    return {
      success: "Pendaftaran berhasil! Mengalihkan ke portal anggota...",
      redirectTo: "/member/dashboard",
    };
  }

  return {
    success:
      "Akun berhasil dibuat. Periksa kotak masuk email Anda untuk verifikasi sebelum login.",
  };
}

export async function forgotPasswordAction(formData: FormData): Promise<ActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit(`forgot:${ip}`, 5, 300_000);
  if (!rate.allowed) {
    return {
      error: `Terlalu banyak permintaan reset. Coba lagi dalam ${rate.retryAfterSec} detik.`,
    };
  }

  const parsed = forgotPasswordSchema.safeParse({
    email: String(formData.get("email") ?? "").toLowerCase(),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Email tidak valid." };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const supabase = await createClient();

  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${appUrl}/auth/callback?next=/reset-password`,
  });

  return {
    success:
      "Jika email terdaftar di Smart Dojo, tautan pengaturan ulang password telah dikirim.",
  };
}

export async function resetPasswordAction(formData: FormData): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse({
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

  if (error) {
    return { error: "Sesi reset password kadaluarsa atau tidak valid. Ulangi permintaan reset." };
  }

  return {
    success: "Password berhasil diperbarui. Silakan login kembali.",
    redirectTo: "/login",
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await logActivity({
      actorId: user.id,
      action: "auth.logout",
      entityType: "profiles",
      entityId: user.id,
    });
  }

  await supabase.auth.signOut();
  redirect("/login");
}
