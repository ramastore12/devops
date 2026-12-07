import { createClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/lib/auth/session";
import { getDojoBankAccount } from "@/lib/payment/bank-account";
import { SettingsManager } from "@/components/features/settings-manager";
import type { MartialArt, Profile } from "@/types/database";

export const metadata = {
  title: "Pengaturan Sistem",
};

export default async function SuperAdminSettingsPage() {
  const ctx = await requireSuperAdmin();
  const supabase = await createClient();
  const bankAccount = getDojoBankAccount();

  const [profilesRes, branchesRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("*, roles(*)")
      .order("created_at", { ascending: false }),
    supabase.from("martial_arts").select("*").order("name"),
  ]);

  return (
    <SettingsManager
      currentUserId={ctx.userId}
      profiles={(profilesRes.data as unknown as Profile[]) ?? []}
      martialArts={(branchesRes.data as unknown as MartialArt[]) ?? []}
      bankAccount={bankAccount}
    />
  );
}
