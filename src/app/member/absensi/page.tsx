import { createClient } from "@/lib/supabase/server";
import { requireMember } from "@/lib/auth/session";
import { MemberAttendanceClient } from "@/components/features/member-attendance";
import type { Attendance, ClassSchedule } from "@/types/database";

export const metadata = {
  title: "Absensi Latihan",
};

export default async function MemberAttendancePage() {
  const ctx = await requireMember();
  const supabase = await createClient();

  const now = new Date();
  const todayDow = now.getDay();
  const todayUtc = now.toISOString().slice(0, 10);

  const [schedulesRes, todayAttRes] = await Promise.all([
    supabase
      .from("class_schedules")
      .select("*, classes(*, martial_arts(*))")
      .eq("is_active", true)
      .order("day_of_week")
      .order("start_time"),
    ctx.member
      ? supabase
          .from("attendance")
          .select("*")
          .eq("member_id", ctx.member.id)
          .eq("attendance_date", todayUtc)
      : Promise.resolve({ data: [] }),
  ]);

  const allSchedules = (schedulesRes.data as unknown as ClassSchedule[]) ?? [];
  const todaySchedules = allSchedules.filter((s) => s.day_of_week === todayDow);
  const otherSchedules = allSchedules.filter((s) => s.day_of_week !== todayDow);

  return (
    <MemberAttendanceClient
      todaySchedules={todaySchedules}
      otherSchedules={otherSchedules}
      todayRecords={(todayAttRes.data as unknown as Attendance[]) ?? []}
      memberName={ctx.member?.full_name ?? ctx.profile.full_name}
      memberCode={ctx.member?.member_code ?? "-"}
    />
  );
}
