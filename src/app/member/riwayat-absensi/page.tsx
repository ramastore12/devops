import Link from "next/link";
import { format } from "date-fns";
import { CalendarCheck, ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireMember } from "@/lib/auth/session";
import { DAY_NAMES_ID, MONTH_NAMES_ID } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { Attendance, AttendanceStatus } from "@/types/database";

export const metadata = {
  title: "Riwayat Kehadiran",
};

const STATUS_BADGE: Record<AttendanceStatus, "success" | "navy" | "warning" | "red"> = {
  hadir: "success",
  izin: "navy",
  sakit: "warning",
  alpa: "red",
};

export default async function MemberAttendanceHistoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireMember();
  const sp = await searchParams;
  const now = new Date();

  const month = Number(sp.month) || now.getMonth() + 1;
  const year = Number(sp.year) || now.getFullYear();

  const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;
  const monthEnd = format(new Date(year, month, 0), "yyyy-MM-dd");

  const supabase = await createClient();
  const { data } = ctx.member
    ? await supabase
        .from("attendance")
        .select("*, class_schedules(day_of_week, start_time, end_time, classes(name))")
        .eq("member_id", ctx.member.id)
        .gte("attendance_date", monthStart)
        .lte("attendance_date", monthEnd)
        .order("attendance_date", { ascending: false })
        .order("check_in_at", { ascending: false })
    : { data: [] };

  const records = (data as unknown as Attendance[]) ?? [];
  const hadir = records.filter((r) => r.status === "hadir").length;
  const izin = records.filter((r) => r.status === "izin").length;
  const sakit = records.filter((r) => r.status === "sakit").length;
  const alpa = records.filter((r) => r.status === "alpa").length;
  const rate = records.length > 0 ? Math.round((hadir / records.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/member/absensi"
            className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-dojo-navy-950"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Kembali ke Absensi
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Riwayat Kehadiran Saya
          </h1>
          <p className="text-sm text-gray-500">
            Periode {MONTH_NAMES_ID[month - 1]} {year}
          </p>
        </div>

        <form className="flex gap-2" method="GET">
          <select
            name="month"
            defaultValue={month}
            className="h-10 rounded-xl border border-dojo-border bg-white px-3 text-sm"
          >
            {MONTH_NAMES_ID.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>
          <select
            name="year"
            defaultValue={year}
            className="h-10 rounded-xl border border-dojo-border bg-white px-3 text-sm"
          >
            {[year - 1, year, year + 1].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-dojo-navy-900 px-4 text-xs font-bold text-white hover:bg-dojo-navy-800"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Statistik Bulanan */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Card className="p-4">
          <p className="text-xs text-gray-500">Persentase</p>
          <p className="mt-1 text-2xl font-extrabold text-dojo-navy-950">{rate}%</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-500">Hadir</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">{hadir}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-500">Izin</p>
          <p className="mt-1 text-2xl font-extrabold text-dojo-navy-800">{izin}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-500">Sakit</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">{sakit}</p>
        </Card>
        <Card className="col-span-2 p-4 sm:col-span-1">
          <p className="text-xs text-gray-500">Alpa</p>
          <p className="mt-1 text-2xl font-extrabold text-dojo-red-600">{alpa}</p>
        </Card>
      </div>

      {records.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="h-6 w-6" />}
          title="Belum ada catatan absensi pada bulan ini"
          description="Lakukan check-in saat sesi latihan dimulai agar kehadiran Anda terekam otomatis."
        />
      ) : (
        <div className="space-y-3">
          {records.map((rec) => (
            <Card key={rec.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-gray-500">
                    {rec.attendance_date} •{" "}
                    {rec.class_schedules
                      ? DAY_NAMES_ID[rec.class_schedules.day_of_week]
                      : ""}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-dojo-navy-950">
                    {rec.class_schedules?.classes?.name ?? "Sesi Latihan"}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-gray-500">
                    Check-In: {format(new Date(rec.check_in_at), "HH:mm:ss")}
                    {rec.check_out_at
                      ? ` • Out: ${format(new Date(rec.check_out_at), "HH:mm:ss")}`
                      : ""}
                  </p>
                </div>
                <Badge variant={STATUS_BADGE[rec.status]}>{rec.status.toUpperCase()}</Badge>
              </div>
              {rec.correction_reason ? (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
                  Catatan Koreksi Admin: {rec.correction_reason}
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
