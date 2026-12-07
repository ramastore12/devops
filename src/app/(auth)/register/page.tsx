"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { registerAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const formData = new FormData(event.currentTarget);
    const result = await registerAction(formData);

    if (result.error) {
      setErrorMsg(result.error);
      toast.error(result.error);
      setLoading(false);
      return;
    }

    setSuccessMsg(result.success ?? "Pendaftaran berhasil.");
    toast.success(result.success ?? "Pendaftaran berhasil.");

    if (result.redirectTo) {
      router.push(result.redirectTo);
      router.refresh();
    } else {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
          Registrasi Siswa
        </p>
        <h2 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
          Bergabung dengan SMART DOJO
        </h2>
        <p className="text-sm text-gray-500">
          Nomor ID anggota unik akan diterbitkan secara otomatis setelah pendaftaran.
        </p>
      </div>

      {errorMsg ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-dojo-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {successMsg ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          name="full_name"
          label="Nama Lengkap"
          placeholder="Contoh: Bagas Pratama"
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="phone"
            type="tel"
            label="Nomor WhatsApp / HP"
            placeholder="0812xxxxxxxx"
            required
          />
          <div className="space-y-1.5">
            <label
              htmlFor="gender"
              className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
            >
              Jenis Kelamin
            </label>
            <select
              id="gender"
              name="gender"
              defaultValue="L"
              className="flex h-11 w-full rounded-xl border border-dojo-border bg-white px-3.5 text-sm text-dojo-obsidian focus:border-dojo-navy-900 focus:outline-none focus:ring-2 focus:ring-dojo-navy-900/10"
            >
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
        </div>

        <Input
          name="email"
          type="email"
          label="Alamat Email"
          placeholder="nama@email.com"
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="password"
            type="password"
            label="Password"
            placeholder="Min. 8 karakter"
            helperText="Wajib huruf besar & angka"
            required
          />
          <Input
            name="confirm_password"
            type="password"
            label="Konfirmasi Password"
            placeholder="Ulangi password"
            required
          />
        </div>

        <Button type="submit" variant="accent" size="lg" loading={loading} className="w-full">
          Buat Akun Anggota
        </Button>
      </form>

      <div className="border-t border-dojo-border pt-5 text-center text-sm text-gray-500">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-bold text-dojo-navy-900 hover:text-dojo-red-600">
          Masuk di sini
        </Link>
      </div>
    </div>
  );
}
