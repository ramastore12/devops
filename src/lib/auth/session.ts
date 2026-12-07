import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Member, Profile, RoleName } from "@/types/database";

export interface AuthContext {
  userId: string;
  email: string;
  role: RoleName;
  profile: Profile;
  member: Member | null;
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profileData, error } = await supabase
    .from("profiles")
    .select("*, roles(*)")
    .eq("id", user.id)
    .single();

  if (error || !profileData || !profileData.is_active) {
    return null;
  }

  const profile = profileData as unknown as Profile;
  const role: RoleName = profile.roles?.name ?? "member";

  const { data: memberData } = await supabase
    .from("members")
    .select("*, martial_arts(*)")
    .eq("profile_id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    email: user.email ?? profile.email,
    role,
    profile,
    member: (memberData as unknown as Member) ?? null,
  };
}

export async function requireAuth(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/login");
  return ctx;
}

export async function requireAdmin(): Promise<AuthContext> {
  const ctx = await requireAuth();
  if (ctx.role !== "super_admin" && ctx.role !== "admin") {
    redirect("/member/dashboard");
  }
  return ctx;
}

export async function requireSuperAdmin(): Promise<AuthContext> {
  const ctx = await requireAuth();
  if (ctx.role !== "super_admin") {
    redirect("/dashboard?error=forbidden");
  }
  return ctx;
}

export async function requireMember(): Promise<AuthContext> {
  const ctx = await requireAuth();
  return ctx;
}

export async function logActivity(params: {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    const supabase = await createClient();
    await supabase.from("activity_logs").insert({
      actor_id: params.actorId,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Jangan gagalkan aksi utama bila penulisan audit log bermasalah
  }
}
