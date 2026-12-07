import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { SchedulesManager } from "@/components/features/schedules-manager";
import type { ClassSchedule, DojoClass, MartialArt } from "@/types/database";

export const metadata = {
  title: "Jadwal Kelas",
};

export default async function AdminSchedulesPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [classesRes, schedulesRes, martialArtsRes] = await Promise.all([
    supabase.from("classes").select("*, martial_arts(*)").order("name"),
    supabase
      .from("class_schedules")
      .select("*, classes(*, martial_arts(*))")
      .order("day_of_week")
      .order("start_time"),
    supabase.from("martial_arts").select("*").order("name"),
  ]);

  return (
    <SchedulesManager
      classes={(classesRes.data as unknown as DojoClass[]) ?? []}
      schedules={(schedulesRes.data as unknown as ClassSchedule[]) ?? []}
      martialArts={(martialArtsRes.data as unknown as MartialArt[]) ?? []}
    />
  );
}
