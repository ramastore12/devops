import { format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import {
  AttendanceManager,
  type MonthlyRecapRow,
} from "@/components/features/attendance-manager";
import type { Attendance, ClassSchedule, Member } from "@/types/database";

export const metadata = {
  title: "Absensi Kehadiran",
};

export default async function AdminAttendancePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const now = new Date();

  const selectedDate =
    typeof sp.date === "string" && sp.date ? sp.date : format(now, "yyyy-MM-dd");
  const selectedSchedule = typeof sp.schedule === "string" ? sp.schedule : "";
  const selectedSearch = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const recapMonth = Number(sp.month) || now.getMonth() + 1;
  const recapYear = Number(sp.year) || now.getFullYear();

  const monthStart = `${recapYear}-${String(recapMonth).padStart(2, "0")}-01`;
  const monthEndDate = new Date(recapYear, recapMonth, 0);
  const monthEnd = format(monthEndDate, "yyyy-MM-dd");

  const supabase = await createClient();

  let dailyQuery = supabase
    .from("attendance")
    .select(
      "*, members(id, member_code, full_name), class_schedules(id, day_of_week, start_time, end_time, classes(name))"
    )
    .eq("attendance_date", selectedDate)
    .order("check_in_at", { ascending: false });

  if (selectedSchedule) {
    dailyQuery = dailyQuery.eq("class_schedule_id", selectedSchedule);
  }

  const [dailyRes, monthRes, schedulesRes, membersRes] = await Promise.all([
    dailyQuery,
    supabase
      .from("attendance")
      .select("member_id, status")
      .gte("attendance_date", monthStart)
      .lte("attendance_date", monthEnd),
    supabase
      .from("class_schedules")
      .select("*, classes(name, location)")
      .eq("is_active", true)
      .order("day_of_week")
      .order("start_time"),
    supabase
      .from("members")
      .select("id, member_code, full_name")
      .eq("status", "active")
      .order("full_name"),
  ]);

  let records = (dailyRes.data as unknown as Attendance[]) ?? [];
  if (selectedSearch) {
    records = records.filter((r) => {
      const name = r.members?.full_name.toLowerCase() ?? "";
      const code = r.members?.member_code.toLowerCase() ?? "";
      return name.includes(selectedSearch) || code.includes(selectedSearch);
    });
  }

  const activeMembers = (membersRes.data as unknown as Pick<Member, "id" | "member_code" | "full_name">[]) ?? [];
  const monthAttendance = monthRes.data ?? [];

  const recap: MonthlyRecapRow[] = activeMembers.map((m) => {
    const mine = monthAttendance.filter((a) => a.member_id === m.id);
    const hadir = mine.filter((a) => a.status === "hadir").length;
    const izin = mine.filter((a) => a.status === "izin").length;
    const sakit = mine.filter((a) => a.status === "sakit").length;
    const alpa = mine.filter((a) => a.status === "alpa").length;
    const total = mine.length;
    const percentage = total > 0 ? Math.round((hadir / total) * 100) : 0;

    return {
      memberId: m.id,
      memberCode: m.member_code,
      fullName: m.full_name,
      hadir,
      izin,
      sakit,
      alpa,
      total,
      percentage,
    };
  });

  return (
    <AttendanceManager
      records={records}
      recap={recap}
      schedules={(schedulesRes.data as unknown as ClassSchedule[]) ?? []}
      members={activeMembers}
      selectedDate={selectedDate}
      selectedSchedule={selectedSchedule}
      selectedSearch={selectedSearch}
      recapMonth={recapMonth}
      recapYear={recapYear}
    />
  );
}
