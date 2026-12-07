import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { AnnouncementsManager } from "@/components/features/announcements-manager";
import type { Announcement } from "@/types/database";

export const metadata = {
  title: "Pengumuman Dojo",
};

export default async function AdminAnnouncementsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  return <AnnouncementsManager items={(data as unknown as Announcement[]) ?? []} />;
}
