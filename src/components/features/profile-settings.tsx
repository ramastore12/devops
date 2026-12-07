"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Save, UserCheck } from "lucide-react";
import { toast } from "sonner";
import {
  changePasswordAction,
  updateProfileAction,
} from "@/app/dashboard/profil/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DojoImage } from "@/components/ui/dojo-image";
import { Input } from "@/components/ui/input";
import type { Member, Profile } from "@/types/database";

interface ProfileSettingsProps {
  profile: Profile;
  member: Member | null;
}

export function ProfileSettings({ profile, member }: ProfileSettingsProps) {
  const router = useRouter();
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [savingPass, setSavingPass] = React.useState(false);

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);
    const res = await updateProfileAction(new FormData(e.currentTarget));
    setSavingProfile(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      router.refresh();
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setSavingPass(true);
    const res = await changePasswordAction(new FormData(form));
    setSavingPass(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      form.reset();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
          Akun Pribadi
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
          Pengaturan Profil & Keamanan
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-dojo-navy-900" />
              Informasi Profil
            </CardTitle>
            <CardDescription>
              Perbarui nama, foto profil, dan informasi kontak Anda.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-dojo-border">
                  <DojoImage
                    src={profile.avatar_url || "/img/default-avatar.png"}
                    alt={profile.full_name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="navy">{profile.roles?.display_name ?? "Pengguna"}</Badge>
                    {member ? <Badge variant="red">{member.member_code}</Badge> : null}
                  </div>
                  <p className="text-xs text-gray-500">{profile.email}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Ganti Foto Profil (JPG / PNG / WebP, maks. 2 MB)
                </label>
                <input
                  type="file"
                  name="avatar"
                  accept="image/jpeg,image/png,image/webp"
                  className="block w-full rounded-xl border border-dojo-border bg-white px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-dojo-navy-100 file:px-3 file:py-1.5 file:font-semibold file:text-dojo-navy-900"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="full_name"
                  label="Nama Lengkap"
                  defaultValue={profile.full_name}
                  required
                />
                <Input
                  name="phone"
                  label="Nomor HP / WhatsApp"
                  defaultValue={profile.phone ?? member?.phone ?? ""}
                />
              </div>

              {member ? (
                <>
                  <Input
                    name="address"
                    label="Alamat Domisili"
                    defaultValue={member.address ?? ""}
                  />
                  <Input
                    name="emergency_contact"
                    label="Kontak Darurat"
                    defaultValue={member.emergency_contact ?? ""}
                  />
                </>
              ) : null}

              <Button type="submit" loading={savingProfile}>
                <Save className="h-4 w-4" />
                Simpan Profil
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-dojo-red-600" />
              Ganti Password
            </CardTitle>
            <CardDescription>
              Gunakan password kuat minimal 8 karakter dengan huruf besar dan angka.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                name="password"
                type="password"
                label="Password Baru"
                placeholder="Minimal 8 karakter"
                required
              />
              <Input
                name="confirm_password"
                type="password"
                label="Konfirmasi Password Baru"
                placeholder="Ulangi password baru"
                required
              />
              <Button type="submit" variant="accent" loading={savingPass} className="w-full">
                Perbarui Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
