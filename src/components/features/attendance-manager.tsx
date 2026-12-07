"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import {
  CalendarCheck,
  CheckCircle2,
  Edit3,
  LogOut,
  Plus,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import {
  adminCheckoutAttendanceAction,
  correctAttendanceAction,
  recordManualAttendanceAction,
} from "@/app/dashboard/absensi/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DAY_NAMES_ID, MONTH_NAMES_ID } from "@/lib/utils";
import type { Attendance, AttendanceStatus, ClassSchedule, Member } from "@/types/database";

export interface MonthlyRecapRow {
  memberId: string;
  memberCode: string;
  fullName: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  total: number;
  percentage: number;
}

interface AttendanceManagerProps {
  records: Attendance[];
  recap: MonthlyRecapRow[];
  schedules: ClassSchedule[];
  members: Pick<Member, "id" | "member_code" | "full_name">[];
  selectedDate: string;
  selectedSchedule: string;
  selectedSearch: string;
  recapMonth: number;
  recapYear: number;
}

const STATUS_BADGE: Record<AttendanceStatus, "success" | "navy" | "warning" | "red"> = {
  hadir: "success",
  izin: "navy",
  sakit: "warning",
  alpa: "red",
};

export function AttendanceManager({
  records,
  recap,
  schedules,
  members,
  selectedDate,
  selectedSchedule,
  selectedSearch,
  recapMonth,
  recapYear,
}: AttendanceManagerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = React.useState<"daily" | "recap">("daily");
  const [search, setSearch] = React.useState(selectedSearch);
  const [manualOpen, setManualOpen] = React.useState(false);
  const [correcting, setCorrecting] = React.useState<Attendance | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  function updateQuery(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    router.push(`/dashboard/absensi?${params.toString()}`);
  }

  async function handleManualSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await recordManualAttendanceAction(new FormData(e.currentTarget));
    setSubmitting(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(res.success);
    setManualOpen(false);
    router.refresh();
  }

  async function handleCorrectionSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await correctAttendanceAction(new FormData(e.currentTarget));
    setSubmitting(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(res.success);
    setCorrecting(null);
    router.refresh();
  }

  async function handleCheckout(id: string) {
    const res = await adminCheckoutAttendanceAction(id);
    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Presensi Digital
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Absensi & Rekap Kehadiran
          </h1>
          <p className="text-sm text-gray-500">
            Pantau check-in harian, catat absensi manual, dan audit koreksi kehadiran.
          </p>
        </div>

        <Button variant="accent" onClick={() => setManualOpen(true)}>
          <Plus className="h-4 w-4" />
          Absensi Manual
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-dojo-border pb-3">
        <Button
          variant={activeTab === "daily" ? "primary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("daily")}
        >
          Daftar Kehadiran Harian ({records.length})
        </Button>
        <Button
          variant={activeTab === "recap" ? "primary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("recap")}
        >
          Rekap Bulanan ({MONTH_NAMES_ID[recapMonth - 1]} {recapYear})
        </Button>
      </div>

      {activeTab === "daily" ? (
        <>
          <Card className="p-4">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-3">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => updateQuery({ date: e.target.value })}
                  className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
                />
              </div>

              <div className="md:col-span-4">
                <select
                  value={selectedSchedule}
                  onChange={(e) => updateQuery({ schedule: e.target.value })}
                  className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
                >
                  <option value="">Semua Sesi Kelas</option>
                  {schedules.map((s) => (
                    <option key={s.id} value={s.id}>
                      {DAY_NAMES_ID[s.day_of_week]} {s.start_time.slice(0, 5)} —{" "}
                      {s.classes?.name}
                    </option>
                  ))}
                </select>
              </div>

              <form
                className="relative md:col-span-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  updateQuery({ q: search });
                }}
              >
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter nama atau kode anggota lalu Enter..."
                  className="h-11 w-full rounded-xl border border-dojo-border bg-white pl-10 pr-4 text-sm"
                />
              </form>
            </div>
          </Card>

          {records.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck className="h-6 w-6" />}
              title="Belum ada data kehadiran pada tanggal ini"
              description="Anggota dapat melakukan check-in mandiri melalui portal siswa, atau catat manual di sini."
              action={
                <Button onClick={() => setManualOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Catat Absensi Manual
                </Button>
              }
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-dojo-border bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Anggota</th>
                      <th className="px-5 py-3.5">Kelas & Sesi</th>
                      <th className="px-5 py-3.5">Check-In / Out</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Catatan / Audit</th>
                      <th className="px-5 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dojo-border/70">
                    {records.map((rec) => (
                      <tr key={rec.id} className="hover:bg-gray-50/60">
                        <td className="px-5 py-3.5">
                          <p className="font-bold text-dojo-navy-950">
                            {rec.members?.full_name ?? "-"}
                          </p>
                          <p className="font-mono text-xs text-gray-500">
                            {rec.members?.member_code}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-gray-800">
                            {rec.class_schedules?.classes?.name ?? "-"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {rec.class_schedules
                              ? `${DAY_NAMES_ID[rec.class_schedules.day_of_week]} • ${rec.class_schedules.start_time.slice(0, 5)}-${rec.class_schedules.end_time.slice(0, 5)}`
                              : "-"}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-gray-700">
                          <div>In: {format(new Date(rec.check_in_at), "HH:mm:ss")}</div>
                          <div className="text-gray-400">
                            Out:{" "}
                            {rec.check_out_at
                              ? format(new Date(rec.check_out_at), "HH:mm:ss")
                              : "-"}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant={STATUS_BADGE[rec.status]}>
                              {rec.status.toUpperCase()}
                            </Badge>
                            {rec.is_manual ? <Badge variant="muted">Manual</Badge> : null}
                          </div>
                        </td>
                        <td className="max-w-xs px-5 py-3.5 text-xs text-gray-600">
                          {rec.notes ? <p>{rec.notes}</p> : null}
                          {rec.correction_reason ? (
                            <p className="mt-1 font-medium text-amber-700">
                              Koreksi: {rec.correction_reason}
                            </p>
                          ) : null}
                          {!rec.notes && !rec.correction_reason ? "-" : null}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex justify-end gap-1">
                            {!rec.check_out_at && rec.status === "hadir" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCheckout(rec.id)}
                                title="Rekam Check-out"
                              >
                                <LogOut className="h-3.5 w-3.5" />
                                Out
                              </Button>
                            ) : null}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setCorrecting(rec)}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Koreksi
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      ) : (
        <div className="space-y-4">
          <Card className="flex flex-wrap items-center gap-3 p-4">
            <select
              value={recapMonth}
              onChange={(e) => updateQuery({ month: e.target.value })}
              className="h-10 rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              {MONTH_NAMES_ID.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
            <select
              value={recapYear}
              onChange={(e) => updateQuery({ year: e.target.value })}
              className="h-10 rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              {[recapYear - 1, recapYear, recapYear + 1].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-dojo-border bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Anggota</th>
                    <th className="px-4 py-3.5 text-center">Hadir</th>
                    <th className="px-4 py-3.5 text-center">Izin</th>
                    <th className="px-4 py-3.5 text-center">Sakit</th>
                    <th className="px-4 py-3.5 text-center">Alpa</th>
                    <th className="px-5 py-3.5 text-right">Persentase Kehadiran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dojo-border/70">
                  {recap.map((row) => (
                    <tr key={row.memberId}>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-dojo-navy-950">{row.fullName}</p>
                        <p className="font-mono text-xs text-gray-500">{row.memberCode}</p>
                      </td>
                      <td className="px-4 py-3.5 text-center font-bold text-emerald-700">
                        {row.hadir}
                      </td>
                      <td className="px-4 py-3.5 text-center text-dojo-navy-800">{row.izin}</td>
                      <td className="px-4 py-3.5 text-center text-amber-700">{row.sakit}</td>
                      <td className="px-4 py-3.5 text-center text-dojo-red-600">{row.alpa}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-200">
                            <div
                              className="h-full rounded-full bg-dojo-navy-900"
                              style={{ width: `${row.percentage}%` }}
                            />
                          </div>
                          <span className="w-11 font-bold text-dojo-navy-950">
                            {row.percentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Modal Absensi Manual */}
      <Modal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title="Catat Absensi Manual"
        description="Sistem otomatis mencegah absensi ganda pada sesi dan tanggal yang sama."
      >
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Pilih Anggota
            </label>
            <select
              name="member_id"
              required
              className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              <option value="">-- Pilih Siswa --</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name} ({m.member_code})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Sesi Jadwal Kelas
            </label>
            <select
              name="class_schedule_id"
              required
              className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              <option value="">-- Pilih Sesi Kelas --</option>
              {schedules.map((s) => (
                <option key={s.id} value={s.id}>
                  {DAY_NAMES_ID[s.day_of_week]} {s.start_time.slice(0, 5)} — {s.classes?.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="attendance_date"
              type="date"
              label="Tanggal Latihan"
              defaultValue={selectedDate}
              required
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Status Kehadiran
              </label>
              <select
                name="status"
                defaultValue="hadir"
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="hadir">Hadir</option>
                <option value="izin">Izin</option>
                <option value="sakit">Sakit</option>
                <option value="alpa">Alpa</option>
              </select>
            </div>
          </div>

          <Input
            name="notes"
            label="Alasan Pencatatan Manual"
            placeholder="Contoh: Ponsel siswa kehabisan baterai / surat izin orang tua"
            required
          />

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => setManualOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={submitting}>
              <CheckCircle2 className="h-4 w-4" />
              Simpan Absensi
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Koreksi Absensi */}
      <Modal
        open={Boolean(correcting)}
        onClose={() => setCorrecting(null)}
        title="Koreksi Status Kehadiran"
        description={
          correcting
            ? `${correcting.members?.full_name} • ${correcting.attendance_date}`
            : undefined
        }
      >
        {correcting ? (
          <form onSubmit={handleCorrectionSubmit} className="space-y-4">
            <input type="hidden" name="attendance_id" value={correcting.id} />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Status Baru
              </label>
              <select
                name="status"
                defaultValue={correcting.status}
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="hadir">Hadir</option>
                <option value="izin">Izin</option>
                <option value="sakit">Sakit</option>
                <option value="alpa">Alpa</option>
              </select>
            </div>

            <Input
              name="correction_reason"
              label="Alasan Koreksi (Wajib Audit)"
              placeholder="Jelaskan alasan perubahan status absensi..."
              required
            />

            <div className="flex justify-end gap-2 pt-3">
              <Button type="button" variant="outline" onClick={() => setCorrecting(null)}>
                Batal
              </Button>
              <Button type="submit" loading={submitting}>
                Simpan Koreksi
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
