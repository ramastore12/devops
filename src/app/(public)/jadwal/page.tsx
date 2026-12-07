import { createClient } from "@/lib/supabase/server";
import { SchedulesManager } from "@/components/features/schedules-manager";
import type { ClassSchedule, DojoClass, MartialArt } from "@/types/database";

export const metadata = {
  title: "Jadwal Kelas",
};

export default async function PublicSchedulePage() {
  const supabase = await createClient();

  const [classesRes, schedulesRes, branchesRes] = await Promise.all([
    supabase.from("classes").select("*, martial_arts(*)").eq("status", "active").order("name"),
    supabase
      .from("class_schedules")
      .select("*, classes(*, martial_arts(*))")
      .eq("is_active", true)
      .order("day_of_week")
      .order("start_time"),
    supabase.from("martial_arts").select("*").eq("is_active", true).order("name"),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SchedulesManager
        classes={(classesRes.data as unknown as DojoClass[]) ?? []}
        schedules={(schedulesRes.data as unknown as ClassSchedule[]) ?? []}
        martialArts={(branchesRes.data as unknown as MartialArt[]) ?? []}
        readOnly
      />
    </div>
  );
}
