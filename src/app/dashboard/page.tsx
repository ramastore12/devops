import Link from "next/link";
import { format, subDays, subMonths } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CalendarCheck,
  Clock,
  Receipt,
  UserCheck,
  UserMinus,
  Users,
  Wallet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { DAY_NAMES_ID, formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DojoImage } from "@/components/ui/dojo-image";
import {
  AttendanceTrendChart,
  RevenueBarChart,
  type AttendancePoint,
  type RevenuePoint,
} from "@/components/charts/dashboard-charts";

export const metadata = {
  title: "Dashboard Admin",
};

export default async function AdminDashboardPage() {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const now = new Date();
  const todayIso = format(now, "yyyy-MM-dd");
  const todayDayOfWeek = now.getDay();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const sevenDaysAgo = format(subDays(now, 6), "yyyy-MM-dd");
  const sixMonthsStart = format(subMonths(now, 5), "yyyy-MM-01");

  const [
    membersRes,
    attendanceTodayRes,
    attendanceWeekRes,
    invoicesUnpaidRes,
    paymentsSixMonthsRes,
    schedulesRes,
    recentMembersRes,
    recentLogsRes,
  ] = await Promise.all([
    supabase.from("members").select("id, status"),
    supabase
      .from("attendance")
      .select("id, status")
      .eq("attendance_date", todayIso),
    supabase
      .from("attendance")
      .select("attendance_date, status")
      .gte("attendance_date", sevenDaysAgo)
      .lte("attendance_date", todayIso),
    supabase
      .from("invoices")
      .select("id, amount, status")
      .in("status", ["unpaid", "overdue"]),
    supabase
      .from("payments")
      .select("amount, verified_at, created_at")
      .eq("status", "verified")
      .gte("created_at", sixMonthsStart),
    supabase
      .from("class_schedules")
      .select("id, day_of_week, start_time, end_time, location_override, classes(name, location, instructor_name, martial_arts(name))")
      .eq("is_active", true)
      .order("day_of_week", { ascending: true })
      .order("start_time", { ascending: true }),
    supabase
      .from("members")
      .select("id, member_code, full_name, belt_level, status, join_date, photo_url, martial_arts(name)")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("activity_logs")
      .select("id, action, entity_type, created_at, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const allMembers = membersRes.data ?? [];
  const totalMembers = allMembers.length;
  const activeMembers = allMembers.filter((m) => m.status === "active").length;
  const inactiveMembers = allMembers.filter((m) => m.status !== "active").length;

  const todayPresent = (attendanceTodayRes.data ?? []).filter(
    (a) => a.status === "hadir"
  ).length;

  const unpaidInvoices = invoicesUnpaidRes.data ?? [];
  const unpaidCount = unpaidInvoices.length;
  const unpaidTotalAmount = unpaidInvoices.reduce((acc, inv) => acc + Number(inv.amount), 0);

  const verifiedPayments = paymentsSixMonthsRes.data ?? [];
  const monthRevenue = verifiedPayments
    .filter((p) => {
      const d = new Date(p.verified_at ?? p.created_at);
      return d.getMonth() + 1 === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((acc, p) => acc + Number(p.amount), 0);

  const allSchedules = schedulesRes.data ?? [];
  const todaySchedules = allSchedules.filter((s) => s.day_of_week === todayDayOfWeek);
  const upcomingSchedules = [
    ...allSchedules.filter((s) => s.day_of_week >= todayDayOfWeek),
    ...allSchedules.filter((s) => s.day_of_week < todayDayOfWeek),
  ].slice(0, 5);

  // Data Grafik Kehadiran 7 Hari Terakhir
  const weekRows = attendanceWeekRes.data ?? [];
  const attendanceChartData: AttendancePoint[] = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(now, 6 - i);
    const iso = format(d, "yyyy-MM-dd");
    const dayRecords = weekRows.filter((r) => r.attendance_date === iso);
    return {
      label: format(d, "dd MMM", { locale: localeId }),
      hadir: dayRecords.filter((r) => r.status === "hadir").length,
      izinSakit: dayRecords.filter((r) => r.status === "izin" || r.status === "sakit").length,
    };
  });

  // Data Grafik Pemasukan 6 Bulan Terakhir
  const revenueChartData: RevenuePoint[] = Array.from({ length: 6 }).map((_, i) => {
    const d = subMonths(now, 5 - i);
    const m = d.getMonth();
    const y = d.getFullYear();
    const total = verifiedPayments
      .filter((p) => {
        const pd = new Date(p.verified_at ?? p.created_at);
        return pd.getMonth() === m && pd.getFullYear() === y;
      })
      .reduce((acc, p) => acc + Number(p.amount), 0);
    return {
      label: format(d, "MMM yy", { locale: localeId }),
      pemasukan: total,
    };
  });

  const kpis = [
    {
      label: "Total Anggota",
      value: String(totalMembers),
      sub: `${activeMembers} aktif • ${inactiveMembers} nonaktif`,
      icon: Users,
      accent: "bg-dojo-navy-900 text-white",
    },
    {
      label: "Kehadiran Hari Ini",
      value: String(todayPresent),
      sub: `${todaySchedules.length} sesi latihan hari ini`,
      icon: CalendarCheck,
      accent: "bg-emerald-600 text-white",
    },
    {
      label: "Iuran Masuk Bulan Ini",
      value: formatRupiah(monthRevenue),
      sub: format(now, "MMMM yyyy", { locale: localeId }),
      icon: Wallet,
      accent: "bg-dojo-red-600 text-white",
    },
    {
      label: "Tagihan Belum Dibayar",
      value: String(unpaidCount),
      sub: `Total ${formatRupiah(unpaidTotalAmount)}`,
      icon: Receipt,
      accent: "bg-amber-500 text-white",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Command Center
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-dojo-navy-950 sm:text-3xl">
            Selamat Datang, {ctx.profile.full_name}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Ringkasan operasional perguruan pada{" "}
            {format(now, "EEEE, dd MMMM yyyy", { locale: localeId })}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/absensi"
            className="inline-flex items-center gap-1.5 rounded-xl bg-dojo-navy-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-dojo-navy-800"
          >
            <CalendarCheck className="h-4 w-4" />
            Kelola Absensi
          </Link>
          <Link
            href="/dashboard/pembayaran"
            className="inline-flex items-center gap-1.5 rounded-xl bg-dojo-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-dojo-red-700"
          >
            Verifikasi Bayar
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Primary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="hover:shadow-card-hover">
              <CardContent className="flex items-start justify-between p-5">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    {item.label}
                  </p>
                  <p className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
                    {item.value}
                  </p>
                  <p className="text-xs text-gray-500">{item.sub}</p>
                </div>
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* KPI Secondary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-dojo-border bg-white px-5 py-3.5 shadow-card">
          <UserCheck className="h-5 w-5 text-emerald-600" />
          <div>
            <p className="text-xs text-gray-500">Anggota Aktif</p>
            <p className="text-base font-bold text-dojo-navy-950">{activeMembers} Siswa</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-dojo-border bg-white px-5 py-3.5 shadow-card">
          <UserMinus className="h-5 w-5 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Anggota Nonaktif / Ditangguhkan</p>
            <p className="text-base font-bold text-dojo-navy-950">{inactiveMembers} Siswa</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-dojo-border bg-white px-5 py-3.5 shadow-card">
          <Calendar className="h-5 w-5 text-dojo-red-600" />
          <div>
            <p className="text-xs text-gray-500">Jadwal Latihan Hari Ini</p>
            <p className="text-base font-bold text-dojo-navy-950">
              {todaySchedules.length} Sesi ({DAY_NAMES_ID[todayDayOfWeek]})
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Statistik Kehadiran 7 Hari Terakhir</CardTitle>
            <CardDescription>
              Perbandingan jumlah kehadiran siswa aktif dan status izin/sakit.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AttendanceTrendChart data={attendanceChartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pemasukan Iuran Terverifikasi (6 Bulan)</CardTitle>
            <CardDescription>
              Akumulasi pembayaran bulanan yang telah diverifikasi admin.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueBarChart data={revenueChartData} />
          </CardContent>
        </Card>
      </div>

      {/* Bottom 3 Columns: Jadwal Terdekat, Anggota Terbaru, Aktivitas Terbaru */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Jadwal Latihan Terdekat</CardTitle>
              <CardDescription>Sesi kelas reguler & prestasi</CardDescription>
            </div>
            <Link
              href="/dashboard/jadwal"
              className="text-xs font-semibold text-dojo-red-600 hover:underline"
            >
              Semua
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingSchedules.length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada jadwal kelas aktif.</p>
            ) : (
              upcomingSchedules.map((sch) => {
                const cls = sch.classes as unknown as {
                  name: string;
                  location: string;
                  instructor_name: string;
                } | null;
                const isToday = sch.day_of_week === todayDayOfWeek;
                return (
                  <div
                    key={sch.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-dojo-border/70 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant={isToday ? "red" : "navy"}>
                          {isToday ? "Hari Ini" : DAY_NAMES_ID[sch.day_of_week]}
                        </Badge>
                        <span className="flex items-center gap-1 text-xs font-medium text-gray-500">
                          <Clock className="h-3.5 w-3.5" />
                          {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)}
                        </span>
                      </div>
                      <p className="mt-1.5 truncate text-sm font-bold text-dojo-navy-950">
                        {cls?.name ?? "Kelas Latihan"}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {sch.location_override || cls?.location} • {cls?.instructor_name}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Anggota Terbaru</CardTitle>
              <CardDescription>5 siswa terakhir terdaftar</CardDescription>
            </div>
            <Link
              href="/dashboard/anggota"
              className="text-xs font-semibold text-dojo-red-600 hover:underline"
            >
              Kelola
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {(recentMembersRes.data ?? []).length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada anggota terdaftar.</p>
            ) : (
              (recentMembersRes.data ?? []).map((member) => {
                const branch = member.martial_arts as unknown as { name: string } | null;
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-dojo-border/70 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-dojo-border">
                        <DojoImage
                          src={member.photo_url || "/img/default-avatar.png"}
                          alt={member.full_name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-dojo-navy-950">
                          {member.full_name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {member.member_code} • {branch?.name ?? member.belt_level}
                        </p>
                      </div>
                    </div>
                    <Badge variant={member.status === "active" ? "success" : "muted"}>
                      {member.status === "active" ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Aktivitas Terbaru</CardTitle>
              <CardDescription>Audit log sistem real-time</CardDescription>
            </div>
            <Activity className="h-4 w-4 text-dojo-navy-900" />
          </CardHeader>
          <CardContent className="space-y-3">
            {(recentLogsRes.data ?? []).length === 0 ? (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <AlertCircle className="h-4 w-4" />
                Belum ada catatan aktivitas.
              </div>
            ) : (
              (recentLogsRes.data ?? []).map((log) => {
                const actor = log.profiles as unknown as { full_name: string } | null;
                return (
                  <div
                    key={log.id}
                    className="flex items-start justify-between gap-3 border-b border-dojo-border/60 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-dojo-navy-950">
                        {log.action}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {actor?.full_name ?? "Sistem"} • {log.entity_type}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-gray-400">
                      {format(new Date(log.created_at), "dd/MM HH:mm")}
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
