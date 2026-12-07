"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Landmark, Plus, Shield, UserCog } from "lucide-react";
import { toast } from "sonner";
import {
  createMartialArtAction,
  createStaffAccountAction,
  toggleAccountActiveAction,
  updateUserRoleAction,
} from "@/app/dashboard/pengaturan/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { DojoBankAccount } from "@/lib/payment/bank-account";
import type { MartialArt, Profile, RoleName } from "@/types/database";

interface SettingsManagerProps {
  currentUserId: string;
  profiles: Profile[];
  martialArts: MartialArt[];
  bankAccount: DojoBankAccount;
}

export function SettingsManager({
  currentUserId,
  profiles,
  martialArts,
  bankAccount,
}: SettingsManagerProps) {
  const router = useRouter();
  const [staffOpen, setStaffOpen] = React.useState(false);
  const [branchOpen, setBranchOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleCreateStaff(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await createStaffAccountAction(new FormData(e.currentTarget));
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setStaffOpen(false);
      router.refresh();
    }
  }

  async function handleCreateBranch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await createMartialArtAction(new FormData(e.currentTarget));
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setBranchOpen(false);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Super Admin Area
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Pengaturan Sistem & Hak Akses
          </h1>
          <p className="text-sm text-gray-500">
            Kelola akun Admin/Pelatih, disiplin bela diri, dan informasi rekening pembayaran iuran.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setBranchOpen(true)}>
            <Plus className="h-4 w-4" />
            Tambah Cabang Bela Diri
          </Button>
          <Button variant="accent" size="sm" onClick={() => setStaffOpen(true)}>
            <Plus className="h-4 w-4" />
            Buat Akun Admin / Pelatih
          </Button>
        </div>
      </div>

      {/* Manajemen Akun & Role */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-dojo-navy-900" />
            Manajemen Akun & Role Pengguna
          </CardTitle>
          <CardDescription>
            Perubahan role dilindungi oleh trigger database & hanya dapat diakses Super Admin.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-dojo-border text-xs uppercase text-gray-500">
                <tr>
                  <th className="py-3">Pengguna</th>
                  <th className="py-3">Role Akses</th>
                  <th className="py-3">Status</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dojo-border/60">
                {profiles.map((p) => {
                  const roleName: RoleName = p.roles?.name ?? "member";
                  const isSelf = p.id === currentUserId;
                  return (
                    <tr key={p.id}>
                      <td className="py-3">
                        <p className="font-bold text-dojo-navy-950">
                          {p.full_name}{" "}
                          {isSelf ? <span className="text-xs text-dojo-red-600">(Anda)</span> : null}
                        </p>
                        <p className="text-xs text-gray-500">{p.email}</p>
                      </td>
                      <td className="py-3">
                        <select
                          disabled={isSelf}
                          defaultValue={roleName}
                          onChange={async (e) => {
                            const res = await updateUserRoleAction(
                              p.id,
                              e.target.value as RoleName
                            );
                            if (res.error) toast.error(res.error);
                            else {
                              toast.success(res.success);
                              router.refresh();
                            }
                          }}
                          className="h-9 rounded-lg border border-dojo-border bg-white px-2.5 text-xs font-semibold disabled:opacity-50"
                        >
                          <option value="super_admin">Super Admin</option>
                          <option value="admin">Admin / Pengurus</option>
                          <option value="member">Anggota / Siswa</option>
                        </select>
                      </td>
                      <td className="py-3">
                        <Badge variant={p.is_active ? "success" : "muted"}>
                          {p.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isSelf}
                          onClick={async () => {
                            const res = await toggleAccountActiveAction(p.id, !p.is_active);
                            if (res.error) toast.error(res.error);
                            else {
                              toast.success(res.success);
                              router.refresh();
                            }
                          }}
                        >
                          {p.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Cabang Bela Diri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-dojo-red-600" />
              Cabang Bela Diri Terdaftar
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {martialArts.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-dojo-border p-3.5"
              >
                <div>
                  <p className="font-bold text-dojo-navy-950">{m.name}</p>
                  <p className="text-xs text-gray-500">{m.description || "-"}</p>
                </div>
                <Badge variant="navy">{m.image_path}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Rekening Transfer Manual */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-dojo-navy-900" />
              Rekening Pembayaran Iuran Dojo
            </CardTitle>
            <CardDescription>
              Ditampilkan di portal anggota untuk transfer manual & verifikasi bendahara.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="space-y-2 rounded-xl bg-gray-50 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Nama Bank</span>
                <span className="font-bold text-dojo-navy-950">{bankAccount.bankName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Nomor Rekening</span>
                <span className="font-mono font-bold text-dojo-red-600">
                  {bankAccount.accountNumber}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Atas Nama</span>
                <span className="font-bold text-dojo-navy-950">{bankAccount.accountHolder}</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-gray-500">
              Ubah rekening tujuan melalui variabel{" "}
              <code className="rounded bg-gray-100 px-1 py-0.5">DOJO_BANK_NAME</code>,{" "}
              <code className="rounded bg-gray-100 px-1 py-0.5">DOJO_BANK_ACCOUNT</code>, dan{" "}
              <code className="rounded bg-gray-100 px-1 py-0.5">DOJO_BANK_HOLDER</code> di{" "}
              <code className="rounded bg-gray-100 px-1 py-0.5">.env.local</code>.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Modal Tambah Staff */}
      <Modal
        open={staffOpen}
        onClose={() => setStaffOpen(false)}
        title="Buat Akun Admin / Pelatih Baru"
        description="Akun langsung aktif tanpa perlu pendaftaran publik."
      >
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <Input name="full_name" label="Nama Lengkap" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input name="email" type="email" label="Email" required />
            <Input name="phone" label="Nomor HP" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Role Akses
              </label>
              <select
                name="role_name"
                defaultValue="admin"
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="admin">Admin / Pengurus</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <Input
              name="password"
              type="password"
              label="Password Awal"
              helperText="Min. 8 karakter, huruf besar & angka"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setStaffOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="accent" loading={submitting}>
              Buat Akun
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah Cabang */}
      <Modal
        open={branchOpen}
        onClose={() => setBranchOpen(false)}
        title="Tambah Cabang Bela Diri"
      >
        <form onSubmit={handleCreateBranch} className="space-y-4">
          <Input name="name" label="Nama Cabang" placeholder="Contoh: Judo / Muay Thai" required />
          <Input
            name="description"
            label="Deskripsi Singkat"
            placeholder="Fokus latihan dan keunggulan program"
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Aset Gambar Lokal (public/img)
            </label>
            <select
              name="image_path"
              defaultValue="/img/martial-arts.jpg"
              className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              <option value="/img/karate.jpg">/img/karate.jpg</option>
              <option value="/img/taekwondo.jpg">/img/taekwondo.jpg</option>
              <option value="/img/martial-arts.jpg">/img/martial-arts.jpg</option>
              <option value="/img/dojo-training.jpg">/img/dojo-training.jpg</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setBranchOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={submitting}>
              Simpan Cabang
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
