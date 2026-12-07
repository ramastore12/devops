"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  startOfMonth,
} from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  Calendar as CalendarIcon,
  Clock,
  Edit3,
  List,
  MapPin,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteClassAction,
  deleteScheduleAction,
  saveClassAction,
  saveScheduleAction,
} from "@/app/dashboard/jadwal/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DAY_NAMES_ID } from "@/lib/utils";
import type { ClassSchedule, DojoClass, MartialArt } from "@/types/database";

interface SchedulesManagerProps {
  classes: DojoClass[];
  schedules: ClassSchedule[];
  martialArts: MartialArt[];
  readOnly?: boolean;
}

type ViewMode = "weekly" | "monthly" | "list" | "today";

export function SchedulesManager({
  classes,
  schedules,
  martialArts,
  readOnly = false,
}: SchedulesManagerProps) {
  const router = useRouter();
  const [view, setView] = React.useState<ViewMode>("weekly");
  const [monthCursor, setMonthCursor] = React.useState(() => new Date());
  const [classModalOpen, setClassModalOpen] = React.useState(false);
  const [editingClass, setEditingClass] = React.useState<DojoClass | null>(null);
  const [scheduleModalOpen, setScheduleModalOpen] = React.useState(false);
  const [editingSchedule, setEditingSchedule] = React.useState<ClassSchedule | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const today = new Date();
  const todayDow = today.getDay();

  const todaySchedules = schedules.filter((s) => s.day_of_week === todayDow && s.is_active);
  const upcomingSchedules = [
    ...schedules.filter((s) => s.day_of_week > todayDow && s.is_active),
    ...schedules.filter((s) => s.day_of_week < todayDow && s.is_active),
  ];

  // Kalender Bulanan
  const monthStart = startOfMonth(monthCursor);
  const monthEnd = endOfMonth(monthCursor);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingEmptyDays = getDay(monthStart);

  async function handleSaveClass(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await saveClassAction(new FormData(e.currentTarget), editingClass?.id);
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setClassModalOpen(false);
      router.refresh();
    }
  }

  async function handleSaveSchedule(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await saveScheduleAction(new FormData(e.currentTarget), editingSchedule?.id);
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setScheduleModalOpen(false);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Agenda Latihan
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Jadwal Kelas & Program Latihan
          </h1>
          <p className="text-sm text-gray-500">
            Tersedia tampilan kalender mingguan, bulanan, daftar sesi, dan jadwal hari ini.
          </p>
        </div>

        {!readOnly ? (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingClass(null);
                setClassModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Tambah Kelas
            </Button>
            <Button
              variant="accent"
              size="sm"
              onClick={() => {
                setEditingSchedule(null);
                setScheduleModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Tambah Sesi Jadwal
            </Button>
          </div>
        ) : null}
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2 border-b border-dojo-border pb-3">
        {[
          { id: "weekly" as const, label: "Kalender Mingguan", icon: CalendarIcon },
          { id: "monthly" as const, label: "Kalender Bulanan", icon: CalendarIcon },
          { id: "today" as const, label: `Hari Ini & Mendatang (${todaySchedules.length})`, icon: Clock },
          { id: "list" as const, label: "List Jadwal & Kelas", icon: List },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              size="sm"
              variant={view === item.id ? "primary" : "ghost"}
              onClick={() => setView(item.id)}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Button>
          );
        })}
      </div>

      {/* VIEW 1: Kalender Mingguan */}
      {view === "weekly" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-7">
          {[1, 2, 3, 4, 5, 6, 0].map((dow) => {
            const dayItems = schedules.filter((s) => s.day_of_week === dow && s.is_active);
            const isToday = dow === todayDow;
            return (
              <Card
                key={dow}
                className={`flex flex-col p-3.5 ${
                  isToday ? "border-dojo-red-600 ring-1 ring-dojo-red-600/20" : ""
                }`}
              >
                <div className="mb-3 flex items-center justify-between border-b border-dojo-border pb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-dojo-navy-950">
                    {DAY_NAMES_ID[dow]}
                  </span>
                  {isToday ? <Badge variant="red">Hari Ini</Badge> : null}
                </div>

                {dayItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-gray-400">Istirahat</p>
                ) : (
                  <div className="space-y-2.5">
                    {dayItems.map((sch) => (
                      <div
                        key={sch.id}
                        className="rounded-xl border border-dojo-border/80 bg-dojo-surface p-2.5 text-xs"
                      >
                        <p className="font-mono font-bold text-dojo-red-600">
                          {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)}
                        </p>
                        <p className="mt-1 font-bold text-dojo-navy-950">
                          {sch.classes?.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                          {sch.classes?.instructor_name}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-500">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">
                            {sch.location_override || sch.classes?.location}
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* VIEW 2: Kalender Bulanan */}
      {view === "monthly" ? (
        <Card className="p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold capitalize text-dojo-navy-950">
              {format(monthCursor, "MMMM yyyy", { locale: localeId })}
            </h2>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setMonthCursor(
                    new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1)
                  )
                }
              >
                Bulan Lalu
              </Button>
              <Button size="sm" variant="outline" onClick={() => setMonthCursor(new Date())}>
                Bulan Ini
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setMonthCursor(
                    new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1)
                  )
                }
              >
                Bulan Depan
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase text-gray-500">
            {DAY_NAMES_ID.map((d) => (
              <div key={d} className="py-2">
                {d.slice(0, 3)}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[82px] rounded-xl bg-gray-50/50" />
            ))}
            {daysInMonth.map((day) => {
              const dow = getDay(day);
              const dayEvents = schedules.filter((s) => s.day_of_week === dow && s.is_active);
              const isTodayDate = format(day, "yyyy-MM-dd") === format(today, "yyyy-MM-dd");
              return (
                <div
                  key={day.toISOString()}
                  className={`min-h-[82px] rounded-xl border p-1.5 text-left ${
                    isTodayDate
                      ? "border-dojo-red-600 bg-dojo-red-50/40"
                      : "border-dojo-border/70 bg-white"
                  }`}
                >
                  <p
                    className={`text-xs font-bold ${
                      isTodayDate ? "text-dojo-red-600" : "text-dojo-navy-950"
                    }`}
                  >
                    {format(day, "d")}
                  </p>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="truncate rounded bg-dojo-navy-900 px-1.5 py-0.5 text-[10px] font-medium text-white"
                        title={`${ev.start_time.slice(0, 5)} ${ev.classes?.name}`}
                      >
                        {ev.start_time.slice(0, 5)} {ev.classes?.name}
                      </div>
                    ))}
                    {dayEvents.length > 2 ? (
                      <p className="text-[10px] font-semibold text-dojo-red-600">
                        +{dayEvents.length - 2} sesi
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      {/* VIEW 3: Jadwal Hari Ini & Mendatang */}
      {view === "today" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-base font-extrabold text-dojo-navy-950">
              Jadwal Hari Ini ({DAY_NAMES_ID[todayDow]})
            </h2>
            <div className="mt-4 space-y-3">
              {todaySchedules.length === 0 ? (
                <p className="text-sm text-gray-500">Tidak ada jadwal latihan hari ini.</p>
              ) : (
                todaySchedules.map((sch) => (
                  <div
                    key={sch.id}
                    className="rounded-xl border border-dojo-red-600/30 bg-dojo-red-50/40 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="red">
                        {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)} WIB
                      </Badge>
                      <span className="text-xs font-semibold text-dojo-navy-800">
                        {sch.classes?.martial_arts?.name}
                      </span>
                    </div>
                    <h3 className="mt-2 font-bold text-dojo-navy-950">{sch.classes?.name}</h3>
                    <p className="mt-1 text-xs text-gray-600">
                      Pelatih: {sch.classes?.instructor_name} •{" "}
                      {sch.location_override || sch.classes?.location}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-extrabold text-dojo-navy-950">Jadwal Mendatang</h2>
            <div className="mt-4 space-y-3">
              {upcomingSchedules.length === 0 ? (
                <p className="text-sm text-gray-500">Belum ada jadwal mendatang.</p>
              ) : (
                upcomingSchedules.slice(0, 6).map((sch) => (
                  <div
                    key={sch.id}
                    className="flex items-center justify-between rounded-xl border border-dojo-border p-3.5"
                  >
                    <div>
                      <Badge variant="navy">{DAY_NAMES_ID[sch.day_of_week]}</Badge>
                      <p className="mt-1.5 text-sm font-bold text-dojo-navy-950">
                        {sch.classes?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {sch.classes?.instructor_name} •{" "}
                        {sch.location_override || sch.classes?.location}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-dojo-navy-900">
                      {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      ) : null}

      {/* VIEW 4: List Jadwal & Manajemen Kelas */}
      {view === "list" ? (
        <div className="space-y-6">
          {schedules.length === 0 ? (
            <EmptyState
              icon={<CalendarIcon className="h-6 w-6" />}
              title="Belum ada sesi jadwal"
              description="Tambahkan kelas terlebih dahulu lalu jadwalkan sesi hari dan jam latihan."
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-dojo-border bg-gray-50 text-xs font-bold uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Hari & Jam</th>
                      <th className="px-5 py-3.5">Nama Kelas</th>
                      <th className="px-5 py-3.5">Pelatih</th>
                      <th className="px-5 py-3.5">Lokasi</th>
                      <th className="px-5 py-3.5">Kapasitas</th>
                      {!readOnly ? <th className="px-5 py-3.5 text-right">Aksi</th> : null}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dojo-border/70">
                    {schedules.map((sch) => (
                      <tr key={sch.id} className="hover:bg-gray-50/60">
                        <td className="px-5 py-3.5">
                          <Badge variant="navy">{DAY_NAMES_ID[sch.day_of_week]}</Badge>
                          <p className="mt-1 font-mono text-xs font-semibold text-gray-700">
                            {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-bold text-dojo-navy-950">{sch.classes?.name}</p>
                          <p className="text-xs text-gray-500">
                            {sch.classes?.martial_arts?.name}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-700">
                          {sch.classes?.instructor_name}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-700">
                          {sch.location_override || sch.classes?.location}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold text-gray-700">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {sch.classes?.capacity} Siswa
                          </span>
                        </td>
                        {!readOnly ? (
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  setEditingSchedule(sch);
                                  setScheduleModalOpen(true);
                                }}
                              >
                                <Edit3 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-dojo-red-600"
                                onClick={async () => {
                                  if (!window.confirm("Hapus sesi jadwal ini?")) return;
                                  const res = await deleteScheduleAction(sch.id);
                                  if (res.error) toast.error(res.error);
                                  else {
                                    toast.success(res.success);
                                    router.refresh();
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {!readOnly ? (
            <div className="space-y-3">
              <h2 className="text-base font-extrabold text-dojo-navy-950">Daftar Master Kelas</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {classes.map((cls) => (
                  <Card key={cls.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant={cls.status === "active" ? "success" : "muted"}>
                          {cls.status}
                        </Badge>
                        <h3 className="mt-2 font-bold text-dojo-navy-950">{cls.name}</h3>
                        <p className="text-xs text-gray-500">
                          {cls.martial_arts?.name} • {cls.instructor_name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {cls.location} • Maks. {cls.capacity} siswa
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            setEditingClass(cls);
                            setClassModalOpen(true);
                          }}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-dojo-red-600"
                          onClick={async () => {
                            if (!window.confirm(`Hapus kelas "${cls.name}" beserta seluruh sesinya?`))
                              return;
                            const res = await deleteClassAction(cls.id);
                            if (res.error) toast.error(res.error);
                            else {
                              toast.success(res.success);
                              router.refresh();
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Modal Master Kelas */}
      {!readOnly ? (
        <Modal
          open={classModalOpen}
          onClose={() => setClassModalOpen(false)}
          title={editingClass ? "Edit Kelas Latihan" : "Tambah Kelas Latihan Baru"}
        >
          <form onSubmit={handleSaveClass} className="space-y-4">
            <Input
              name="name"
              label="Nama Kelas"
              defaultValue={editingClass?.name ?? ""}
              placeholder="Contoh: Karate Anak & Pemula"
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Cabang Bela Diri
                </label>
                <select
                  name="martial_art_id"
                  defaultValue={editingClass?.martial_art_id ?? ""}
                  required
                  className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
                >
                  <option value="">-- Pilih Cabang --</option>
                  {martialArts.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                name="instructor_name"
                label="Nama Pelatih"
                defaultValue={editingClass?.instructor_name ?? ""}
                placeholder="Sensei / Sabumnim ..."
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                name="location"
                label="Lokasi Latihan"
                defaultValue={editingClass?.location ?? "Dojo Utama"}
                required
              />
              <Input
                name="capacity"
                type="number"
                min={1}
                label="Kapasitas"
                defaultValue={editingClass?.capacity ?? 30}
                required
              />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Status
                </label>
                <select
                  name="status"
                  defaultValue={editingClass?.status ?? "active"}
                  className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
                >
                  <option value="active">Aktif</option>
                  <option value="full">Penuh</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>
            </div>
            <Input
              name="description"
              label="Deskripsi Singkat"
              defaultValue={editingClass?.description ?? ""}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setClassModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" loading={submitting}>
                Simpan Kelas
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}

      {/* Modal Sesi Jadwal */}
      {!readOnly ? (
        <Modal
          open={scheduleModalOpen}
          onClose={() => setScheduleModalOpen(false)}
          title={editingSchedule ? "Edit Sesi Jadwal" : "Tambah Sesi Jadwal Latihan"}
        >
          <form onSubmit={handleSaveSchedule} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Pilih Kelas
              </label>
              <select
                name="class_id"
                defaultValue={editingSchedule?.class_id ?? ""}
                required
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="">-- Pilih Kelas --</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.martial_arts?.name})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Hari Latihan
                </label>
                <select
                  name="day_of_week"
                  defaultValue={editingSchedule?.day_of_week ?? 1}
                  className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
                >
                  {DAY_NAMES_ID.map((day, idx) => (
                    <option key={day} value={idx}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                name="start_time"
                type="time"
                label="Jam Mulai"
                defaultValue={editingSchedule?.start_time?.slice(0, 5) ?? "16:00"}
                required
              />
              <Input
                name="end_time"
                type="time"
                label="Jam Selesai"
                defaultValue={editingSchedule?.end_time?.slice(0, 5) ?? "18:00"}
                required
              />
            </div>

            <Input
              name="location_override"
              label="Lokasi Khusus (Opsional)"
              defaultValue={editingSchedule?.location_override ?? ""}
              placeholder="Kosongkan untuk memakai lokasi default kelas"
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setScheduleModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" variant="accent" loading={submitting}>
                Simpan Jadwal
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
