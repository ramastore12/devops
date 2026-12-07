"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  History,
  LogOut,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  memberCheckInAction,
  memberCheckOutAction,
} from "@/app/member/absensi/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DAY_NAMES_ID } from "@/lib/utils";
import type { Attendance, ClassSchedule } from "@/types/database";

interface MemberAttendanceProps {
  todaySchedules: ClassSchedule[];
  otherSchedules: ClassSchedule[];
  todayRecords: Attendance[];
  memberName: string;
  memberCode: string;
}

export function MemberAttendanceClient({
  todaySchedules,
  otherSchedules,
  todayRecords,
  memberName,
  memberCode,
}: MemberAttendanceProps) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [showOtherSessions, setShowOtherSessions] = React.useState(
    todaySchedules.length === 0
  );
  const [nowText, setNowText] = React.useState("");

  React.useEffect(() => {
    const update = () =>
      setNowText(format(new Date(), "EEEE, dd MMM yyyy • HH:mm:ss", { locale: localeId }));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const recordBySchedule = new Map(
    todayRecords.map((r) => [r.class_schedule_id, r])
  );

  async function handleCheckIn(scheduleId: string) {
    setBusyId(scheduleId);
    const res = await memberCheckInAction(scheduleId);
    setBusyId(null);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      router.refresh();
    }
  }

  async function handleCheckOut(attendanceId: string) {
    setBusyId(attendanceId);
    const res = await memberCheckOutAction(attendanceId);
    setBusyId(null);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      router.refresh();
    }
  }

  const renderSessionCard = (sch: ClassSchedule, highlightToday: boolean) => {
    const existing = recordBySchedule.get(sch.id);
    const isCheckedIn = Boolean(existing);
    const isCheckedOut = Boolean(existing?.check_out_at);

    return (
      <Card
        key={sch.id}
        className={`p-5 ${
          highlightToday ? "border-dojo-navy-900/20" : "border-dojo-border"
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={highlightToday ? "red" : "navy"}>
                {DAY_NAMES_ID[sch.day_of_week]}
              </Badge>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-dojo-navy-900">
                <Clock className="h-3.5 w-3.5" />
                {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)} WIB
              </span>
              {isCheckedIn ? <Badge variant="success">Tercatat Hadir</Badge> : null}
            </div>

            <h3 className="text-base font-extrabold text-dojo-navy-950">
              {sch.classes?.name}
            </h3>
            <p className="flex items-center gap-1.5 text-xs text-gray-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {sch.location_override || sch.classes?.location} • {sch.classes?.instructor_name}
            </p>

            {existing ? (
              <p className="font-mono text-[11px] text-emerald-700">
                Check-In: {format(new Date(existing.check_in_at), "HH:mm:ss")}
                {existing.check_out_at
                  ? ` • Check-Out: ${format(new Date(existing.check_out_at), "HH:mm:ss")}`
                  : ""}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            {!isCheckedIn ? (
              <Button
                variant="accent"
                size="lg"
                loading={busyId === sch.id}
                onClick={() => handleCheckIn(sch.id)}
                className="w-full sm:w-auto"
              >
                <CalendarCheck className="h-4 w-4" />
                Check-In Hadir
              </Button>
            ) : !isCheckedOut && existing ? (
              <Button
                variant="outline"
                size="md"
                loading={busyId === existing.id}
                onClick={() => handleCheckOut(existing.id)}
                className="w-full sm:w-auto"
              >
                <LogOut className="h-4 w-4" />
                Check-Out (Opsional)
              </Button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Sesi Selesai
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Presensi Mandiri
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Absensi Latihan
          </h1>
          <p className="text-xs text-gray-500 sm:text-sm">
            {memberName} ({memberCode}) • {nowText}
          </p>
        </div>

        <Link
          href="/member/riwayat-absensi"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-dojo-border bg-white px-4 py-2.5 text-xs font-bold text-dojo-navy-950 hover:bg-gray-50"
        >
          <History className="h-4 w-4" />
          Lihat Riwayat Kehadiran
        </Link>
      </div>

      {/* Sesi Hari Ini */}
      <div className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-dojo-navy-900">
          Jadwal Sesi Hari Ini ({todaySchedules.length})
        </h2>

        {todaySchedules.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck className="h-6 w-6" />}
            title="Tidak ada jadwal reguler hari ini"
            description="Jika Anda mengikuti latihan tambahan/pengganti hari ini, tampilkan seluruh sesi kelas di bawah."
          />
        ) : (
          <div className="space-y-3">
            {todaySchedules.map((sch) => renderSessionCard(sch, true))}
          </div>
        )}
      </div>

      {/* Sesi Kelas Lainnya (untuk latihan pengganti / tambahan) */}
      {otherSchedules.length > 0 ? (
        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={() => setShowOtherSessions((prev) => !prev)}
            className="text-xs font-bold text-dojo-navy-900 underline-offset-4 hover:text-dojo-red-600 hover:underline"
          >
            {showOtherSessions
              ? "Sembunyikan sesi kelas hari lain"
              : `Ikut latihan tambahan / pengganti? Lihat ${otherSchedules.length} sesi lainnya`}
          </button>

          {showOtherSessions ? (
            <div className="space-y-3">
              {otherSchedules.map((sch) => renderSessionCard(sch, false))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
