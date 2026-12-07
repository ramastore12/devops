import Link from "next/link";
import { format, subDays } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Calendar,
  CalendarCheck,
  Clock,
  Megaphone,
  Newspaper,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireMember } from "@/lib/auth/session";
import { DAY_NAMES_ID, formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DojoImage } from "@/components/ui/dojo-image";

export const metadata = {
  title: "Dashboard Anggota",
};

export default async function MemberDashboardPage() {
  const ctx = await requireMember();
  const supabase = await createClient();

  const now = new Date();
  const todayUtc = now.toISOString().slice(0, 10);
  const todayDow = now.getDay();
  const thirtyDaysAgo = format(subDays(now, 30), "yyyy-MM-dd");

  const memberId = ctx.member?.id ?? null;

  const [announcementsRes, schedulesRes, newsRes, attendanceRes, invoicesRes] =
    await Promise.all([
      supabase
        .from("announcements")
        .select("id, title, content, priority, created_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("class_schedules")
        .select("id, day_of_week, start_time, end_time, location_override, classes(name, location, instructor_name)")
        .eq("is_active", true)
        .order("day_of_week")
        .order("start_time"),
      supabase
        .from("news")
        .select("id, title, slug, excerpt, thumbnail_url, published_at, news_categories(name)")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(3),
      memberId
        ? supabase
            .from("attendance")
            .select("id, attendance_date, status")
            .eq("member_id", memberId)
            .gte("attendance_date", thirtyDaysAgo)
        : Promise.resolve({ data: [] }),
      memberId
        ? supabase
            .from("invoices")
            .select("id, invoice_number, amount, due_date, status, billing_month, billing_year")
            .eq("member_id", memberId)
            .order("billing_year", { ascending: false })
            .order("billing_month", { ascending: false })
            .limit(4)
        : Promise.resolve({ data: [] }),
    ]);

  const attRows = attendanceRes.data ?? [];
  const hadirCount = attRows.filter((a) => a.status === "hadir").length;
  const attRate = attRows.length > 0 ? Math.round((hadirCount / attRows.length) * 100) : 0;
  const checkedInToday = attRows.some((a) => a.attendance_date === todayUtc);

  const invoices = invoicesRes.data ?? [];
  const unpaidInvoices = invoices.filter(
    (i) => i.status === "unpaid" || i.status === "overdue"
  );
  const totalDue = unpaidInvoices.reduce((acc, i) => acc + Number(i.amount), 0);

  const allSchedules = schedulesRes.data ?? [];
  const upcomingSchedules = [
    ...allSchedules.filter((s) => s.day_of_week >= todayDow),
    ...allSchedules.filter((s) => s.day_of_week < todayDow),
  ].slice(0, 4);

  const announcements = announcementsRes.data ?? [];
  const latestNews = newsRes.data ?? [];

  const displayName = ctx.member?.full_name ?? ctx.profile.full_name;
  const beltLevel = ctx.member?.belt_level ?? "Sabuk Putih";
  const memberStatus = ctx.member?.status ?? "active";
  const branchName = ctx.member?.martial_arts?.name ?? "SMART DOJO";

  return (
    <div className="space-y-5">
      {/* Hero Member Card (Mobile-First) */}
      <section className="relative overflow-hidden rounded-3xl bg-dojo-navy-950 p-5 text-white shadow-card sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-dojo-red-600/20 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-white/20 bg-dojo-navy-800 sm:h-20 sm:w-20">
              <DojoImage
                src={ctx.member?.photo_url || ctx.profile.avatar_url || "/img/default-avatar.png"}
                alt={displayName}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-dojo-red-500">
                Osu, Selamat Berlatih
              </p>
              <h1 className="mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">
                {displayName}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono font-semibold text-white/90">
                  {ctx.member?.member_code ?? "ANGGOTA"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-dojo-red-600/90 px-2.5 py-0.5 font-semibold text-white">
                  <Award className="h-3 w-3" />
                  {beltLevel}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-semibold text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  {memberStatus === "active" ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-white/60">Cabang: {branchName}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <Link
              href="/member/absensi"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-dojo-red-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-dojo-red-700 active:scale-[0.98]"
            >
              <CalendarCheck className="h-5 w-5" />
              {checkedInToday ? "Sudah Check-In Hari Ini" : "Absensi Sekarang"}
            </Link>
            <span className="text-center text-[11px] text-white/55 sm:text-right">
              {format(now, "EEEE, dd MMMM yyyy", { locale: localeId })}
            </span>
          </div>
        </div>
      </section>

      {/* Pengumuman Aktif */}
      {announcements.length > 0 ? (
        <div className="space-y-2.5">
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className={`flex items-start gap-3 rounded-2xl border p-4 ${
                ann.priority === "urgent"
                  ? "border-red-200 bg-red-50 text-dojo-red-700"
                  : ann.priority === "important"
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-dojo-border bg-white text-dojo-navy-950"
              }`}
            >
              <Megaphone className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 text-xs sm:text-sm">
                <p className="font-bold">{ann.title}</p>
                <p className="mt-0.5 opacity-85">{ann.content}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Ringkasan Cepat */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Kehadiran (30 Hari)
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-dojo-navy-950">{hadirCount}x</p>
          <p className="text-xs text-emerald-700">{attRate}% rasio hadir</p>
        </Card>

        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Status Iuran
          </p>
          <p
            className={`mt-1.5 text-lg font-extrabold sm:text-xl ${
              unpaidInvoices.length > 0 ? "text-dojo-red-600" : "text-emerald-700"
            }`}
          >
            {unpaidInvoices.length > 0 ? `${unpaidInvoices.length} Tagihan` : "Lunas"}
          </p>
          <p className="truncate text-xs text-gray-500">
            {unpaidInvoices.length > 0 ? formatRupiah(totalDue) : "Tidak ada tunggakan"}
          </p>
        </Card>

        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Tingkat Sabuk
          </p>
          <p className="mt-1.5 truncate text-base font-extrabold text-dojo-navy-950 sm:text-lg">
            {beltLevel}
          </p>
          <p className="truncate text-xs text-gray-500">{branchName}</p>
        </Card>

        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Akses Cepat
          </p>
          <div className="mt-2 flex flex-col gap-1">
            <Link
              href="/member/riwayat-absensi"
              className="text-xs font-bold text-dojo-navy-900 hover:text-dojo-red-600"
            >
              Riwayat Absen →
            </Link>
            <Link
              href="/member/iuran"
              className="text-xs font-bold text-dojo-navy-900 hover:text-dojo-red-600"
            >
              Bayar Iuran →
            </Link>
          </div>
        </Card>
      </div>

      {/* Alert Tagihan Jika Ada */}
      {unpaidInvoices.length > 0 ? (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-dojo-red-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-dojo-red-600" />
            <div className="text-sm">
              <p className="font-bold text-dojo-red-700">
                Anda memiliki {unpaidInvoices.length} tagihan iuran belum lunas (
                {formatRupiah(totalDue)})
              </p>
              <p className="text-xs text-dojo-red-700/80">
                Lakukan pembayaran dan unggah bukti transfer agar segera diverifikasi bendahara dojo.
              </p>
            </div>
          </div>
          <Link
            href="/member/iuran"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-dojo-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-dojo-red-700"
          >
            <Receipt className="h-4 w-4" />
            Lihat Tagihan
          </Link>
        </div>
      ) : null}

      {/* Jadwal Terdekat & Berita Terbaru */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-dojo-red-600" />
              Jadwal Latihan Terdekat
            </CardTitle>
            <Link
              href="/member/jadwal"
              className="text-xs font-semibold text-dojo-navy-900 hover:text-dojo-red-600"
            >
              Semua Jadwal
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingSchedules.length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada jadwal kelas tersedia.</p>
            ) : (
              upcomingSchedules.map((sch) => {
                const cls = sch.classes as unknown as {
                  name: string;
                  location: string;
                  instructor_name: string;
                } | null;
                const isToday = sch.day_of_week === todayDow;
                return (
                  <div
                    key={sch.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-dojo-border/80 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant={isToday ? "red" : "navy"}>
                          {isToday ? "Hari Ini" : DAY_NAMES_ID[sch.day_of_week]}
                        </Badge>
                        <span className="flex items-center gap-1 font-mono text-xs font-semibold text-gray-600">
                          <Clock className="h-3.5 w-3.5" />
                          {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)}
                        </span>
                      </div>
                      <p className="mt-1.5 truncate text-sm font-bold text-dojo-navy-950">
                        {cls?.name}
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
            <CardTitle className="flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-dojo-navy-900" />
              Berita Terbaru Dojo
            </CardTitle>
            <Link
              href="/member/berita"
              className="text-xs font-semibold text-dojo-navy-900 hover:text-dojo-red-600"
            >
              Semua Berita
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {latestNews.length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada berita dipublikasikan.</p>
            ) : (
              latestNews.map((item) => {
                const cat = item.news_categories as unknown as { name: string } | null;
                return (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group flex items-center gap-3.5 rounded-xl border border-dojo-border/80 p-3 transition hover:border-dojo-navy-900/30 hover:bg-gray-50"
                  >
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-dojo-navy-900">
                      <DojoImage
                        src={item.thumbnail_url || "/img/dojo-training.jpg"}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase text-dojo-red-600">
                        {cat?.name ?? "Info Dojo"}
                      </p>
                      <p className="line-clamp-2 text-sm font-bold text-dojo-navy-950 group-hover:text-dojo-red-600">
                        {item.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-dojo-navy-950" />
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
