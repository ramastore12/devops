"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Edit3,
  Eye,
  Plus,
  Power,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  createMemberAction,
  deleteMemberAction,
  toggleMemberStatusAction,
  updateMemberAction,
} from "@/app/dashboard/anggota/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DojoImage } from "@/components/ui/dojo-image";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { DojoClass, MartialArt, Member } from "@/types/database";

export interface MemberWithClasses extends Member {
  enrolled_class_ids: string[];
}

interface MembersManagerProps {
  members: MemberWithClasses[];
  totalCount: number;
  page: number;
  pageSize: number;
  martialArts: MartialArt[];
  classes: DojoClass[];
  initialSearch: string;
  initialStatus: string;
  initialBranch: string;
}

const BELT_SUGGESTIONS = [
  "Sabuk Putih",
  "Sabuk Kuning",
  "Sabuk Hijau",
  "Sabuk Biru",
  "Sabuk Cokelat",
  "Sabuk Merah",
  "Sabuk Hitam DAN I",
  "Sabuk Hitam DAN II",
];

export function MembersManager({
  members,
  totalCount,
  page,
  pageSize,
  martialArts,
  classes,
  initialSearch,
  initialStatus,
  initialBranch,
}: MembersManagerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = React.useState(initialSearch);
  const [formModalOpen, setFormModalOpen] = React.useState(false);
  const [editingMember, setEditingMember] = React.useState<MemberWithClasses | null>(null);
  const [detailMember, setDetailMember] = React.useState<MemberWithClasses | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  function updateFilters(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    if (!("page" in updates)) params.set("page", "1");
    router.push(`/dashboard/anggota?${params.toString()}`);
  }

  function openCreate() {
    setEditingMember(null);
    setFormModalOpen(true);
  }

  function openEdit(member: MemberWithClasses) {
    setEditingMember(member);
    setFormModalOpen(true);
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const res = editingMember
      ? await updateMemberAction(editingMember.id, formData)
      : await createMemberAction(formData);

    setSubmitting(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(res.success ?? "Berhasil disimpan.");
    setFormModalOpen(false);
    router.refresh();
  }

  async function handleToggleStatus(member: MemberWithClasses) {
    const next = member.status === "active" ? "inactive" : "active";
    const res = await toggleMemberStatusAction(member.id, next);
    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      router.refresh();
    }
  }

  async function handleDelete(member: MemberWithClasses) {
    const confirmed = window.confirm(
      `Hapus permanen data anggota ${member.full_name} (${member.member_code})? Riwayat absensi & tagihan terkait juga akan terhapus.`
    );
    if (!confirmed) return;

    const res = await deleteMemberAction(member.id);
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
            Database Siswa
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Manajemen Anggota
          </h1>
          <p className="text-sm text-gray-500">
            Total {totalCount} anggota sesuai filter aktif.
          </p>
        </div>
        <Button onClick={openCreate} variant="accent">
          <Plus className="h-4 w-4" />
          Tambah Anggota
        </Button>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <form
            className="relative md:col-span-5"
            onSubmit={(e) => {
              e.preventDefault();
              updateFilters({ q: search });
            }}
          >
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, ID anggota (SDJ-...), atau no HP..."
              className="h-11 w-full rounded-xl border border-dojo-border bg-white pl-10 pr-4 text-sm focus:border-dojo-navy-900 focus:outline-none"
            />
          </form>

          <select
            value={initialBranch}
            onChange={(e) => updateFilters({ branch: e.target.value })}
            className="h-11 rounded-xl border border-dojo-border bg-white px-3 text-sm md:col-span-3"
          >
            <option value="">Semua Cabang Bela Diri</option>
            {martialArts.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={initialStatus}
            onChange={(e) => updateFilters({ status: e.target.value })}
            className="h-11 rounded-xl border border-dojo-border bg-white px-3 text-sm md:col-span-2"
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
            <option value="suspended">Ditangguhkan</option>
          </select>

          <Button
            type="button"
            variant="outline"
            className="md:col-span-2"
            onClick={() => updateFilters({ q: search })}
          >
            Terapkan
          </Button>
        </div>
      </Card>

      {/* Member List */}
      {members.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="Belum ada anggota ditemukan"
          description="Ubah kata kunci pencarian Anda atau tambahkan anggota dojo baru."
          action={
            <Button onClick={openCreate} variant="primary">
              <Plus className="h-4 w-4" />
              Tambah Anggota Pertama
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-dojo-border bg-gray-50/80 text-xs font-bold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Anggota</th>
                  <th className="px-5 py-3.5">Cabang & Sabuk</th>
                  <th className="px-5 py-3.5">Kontak</th>
                  <th className="px-5 py-3.5">Bergabung</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dojo-border/70">
                {members.map((member) => (
                  <tr key={member.id} className="transition hover:bg-gray-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-dojo-border">
                          <DojoImage
                            src={member.photo_url || "/img/default-avatar.png"}
                            alt={member.full_name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-dojo-navy-950">{member.full_name}</p>
                          <p className="font-mono text-xs text-gray-500">
                            {member.member_code} • {member.gender === "L" ? "Putra" : "Putri"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-gray-800">
                        {member.martial_arts?.name ?? "Belum dipilih"}
                      </p>
                      <Badge variant="navy" className="mt-1">
                        {member.belt_level}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-600">
                      <p>{member.phone || "-"}</p>
                      <p className="max-w-[180px] truncate text-gray-400">
                        {member.address || "-"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-600">{member.join_date}</td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          member.status === "active"
                            ? "success"
                            : member.status === "suspended"
                              ? "red"
                              : "muted"
                        }
                      >
                        {member.status === "active"
                          ? "Aktif"
                          : member.status === "suspended"
                            ? "Ditangguhkan"
                            : "Nonaktif"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Detail Profil"
                          onClick={() => setDetailMember(member)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Edit"
                          onClick={() => openEdit(member)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title={member.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                          onClick={() => handleToggleStatus(member)}
                        >
                          <Power className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Hapus"
                          onClick={() => handleDelete(member)}
                          className="text-dojo-red-600 hover:bg-red-50 hover:text-dojo-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-dojo-border bg-gray-50/50 px-5 py-3.5 text-xs text-gray-600">
            <span>
              Halaman <strong>{page}</strong> dari <strong>{totalPages}</strong> ({totalCount} data)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => updateFilters({ page: String(page - 1) })}
              >
                Sebelumnya
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => updateFilters({ page: String(page + 1) })}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Modal Tambah / Edit Anggota */}
      <Modal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingMember ? `Edit Anggota (${editingMember.member_code})` : "Tambah Anggota Baru"}
        description="Nomor ID anggota diterbitkan otomatis oleh database."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="full_name"
              label="Nama Lengkap"
              defaultValue={editingMember?.full_name ?? ""}
              required
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Jenis Kelamin
              </label>
              <select
                name="gender"
                defaultValue={editingMember?.gender ?? "L"}
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3.5 text-sm"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="phone"
              label="Nomor Telepon / WA"
              defaultValue={editingMember?.phone ?? ""}
              placeholder="0812xxxxxxxx"
            />
            <Input
              name="date_of_birth"
              type="date"
              label="Tanggal Lahir"
              defaultValue={editingMember?.date_of_birth ?? ""}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Cabang Bela Diri
              </label>
              <select
                name="martial_art_id"
                defaultValue={editingMember?.martial_art_id ?? ""}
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

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Tingkat Sabuk
              </label>
              <input
                name="belt_level"
                list="belt-list"
                defaultValue={editingMember?.belt_level ?? "Sabuk Putih"}
                required
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3.5 text-sm"
              />
              <datalist id="belt-list">
                {BELT_SUGGESTIONS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Status Keanggotaan
              </label>
              <select
                name="status"
                defaultValue={editingMember?.status ?? "active"}
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
                <option value="suspended">Ditangguhkan</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="join_date"
              type="date"
              label="Tanggal Bergabung"
              defaultValue={editingMember?.join_date ?? new Date().toISOString().slice(0, 10)}
              required
            />
            <Input
              name="emergency_contact"
              label="Kontak Darurat (Orang Tua / Wali)"
              defaultValue={editingMember?.emergency_contact ?? ""}
              placeholder="Nama & nomor telepon"
            />
          </div>

          <Input
            name="address"
            label="Alamat Lengkap"
            defaultValue={editingMember?.address ?? ""}
          />

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Kelas yang Diikuti
            </label>
            <div className="grid gap-2 rounded-xl border border-dojo-border bg-gray-50 p-3 sm:grid-cols-2">
              {classes.map((cls) => (
                <label
                  key={cls.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm"
                >
                  <input
                    type="checkbox"
                    name="class_ids"
                    value={cls.id}
                    defaultChecked={editingMember?.enrolled_class_ids.includes(cls.id)}
                    className="h-4 w-4 rounded border-gray-300 text-dojo-navy-900"
                  />
                  <span>{cls.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-dojo-border pt-4">
            <Button type="button" variant="outline" onClick={() => setFormModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={submitting}>
              {editingMember ? "Simpan Perubahan" : "Simpan Anggota"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail Anggota */}
      <Modal
        open={Boolean(detailMember)}
        onClose={() => setDetailMember(null)}
        title="Profil Detail Anggota"
        description={detailMember?.member_code}
      >
        {detailMember ? (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-dojo-border">
                <DojoImage
                  src={detailMember.photo_url || "/img/default-avatar.png"}
                  alt={detailMember.full_name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h4 className="text-lg font-extrabold text-dojo-navy-950">
                  {detailMember.full_name}
                </h4>
                <p className="font-mono text-xs text-gray-500">{detailMember.member_code}</p>
                <div className="mt-1.5 flex gap-2">
                  <Badge variant="navy">{detailMember.belt_level}</Badge>
                  <Badge variant={detailMember.status === "active" ? "success" : "muted"}>
                    {detailMember.status}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-4 text-xs">
              <div>
                <p className="text-gray-400">Cabang Bela Diri</p>
                <p className="font-semibold text-dojo-navy-950">
                  {detailMember.martial_arts?.name ?? "-"}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Jenis Kelamin</p>
                <p className="font-semibold text-dojo-navy-950">
                  {detailMember.gender === "L" ? "Laki-laki" : "Perempuan"}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Nomor Telepon</p>
                <p className="font-semibold text-dojo-navy-950">{detailMember.phone || "-"}</p>
              </div>
              <div>
                <p className="text-gray-400">Tanggal Bergabung</p>
                <p className="font-semibold text-dojo-navy-950">{detailMember.join_date}</p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-400">Alamat</p>
                <p className="font-semibold text-dojo-navy-950">{detailMember.address || "-"}</p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-400">Kontak Darurat</p>
                <p className="font-semibold text-dojo-navy-950">
                  {detailMember.emergency_contact || "-"}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
