"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { loginAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(() => {
    const err = searchParams.get("error");
    if (err === "account_disabled") {
      return "Akun Anda dinonaktifkan. Silakan hubungi pengurus dojo.";
    }
    if (err === "auth_callback_failed") {
      return "Tautan verifikasi tidak valid atau sudah kedaluwarsa.";
    }
    return null;
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(event.currentTarget);
    const result = await loginAction(formData);

    if (result.error) {
      setErrorMsg(result.error);
      toast.error(result.error);
      setLoading(false);
      return;
    }

    toast.success(result.success ?? "Berhasil masuk!");
    const redirectParam = searchParams.get("redirect");
    const safeRedirect =
      redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
        ? redirectParam
        : result.redirectTo ?? "/member/dashboard";

    router.push(safeRedirect);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
          Portal Akses
        </p>
        <h2 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
          Masuk ke SMART DOJO
        </h2>
        <p className="text-sm text-gray-500">
          Gunakan email dan password akun anggota atau pengurus Anda.
        </p>
      </div>

      {errorMsg ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-dojo-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Input
            name="email"
            type="email"
            label="Alamat Email"
            placeholder="nama@email.com"
            autoComplete="email"
            required
            className="pl-10"
          />
          <Mail className="pointer-events-none absolute bottom-3 left-3.5 h-4 w-4 text-gray-400" />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-dojo-red-600 hover:text-dojo-red-700"
            >
              Lupa password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Masukkan password Anda"
              required
              className="flex h-11 w-full rounded-xl border border-dojo-border bg-white pl-10 pr-10 text-sm text-dojo-obsidian placeholder:text-gray-400 focus:border-dojo-navy-900 focus:outline-none focus:ring-2 focus:ring-dojo-navy-900/10"
            />
            <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-700"
              aria-label="Tampilkan password"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Masuk Sekarang
        </Button>
      </form>

      <div className="border-t border-dojo-border pt-5 text-center text-sm text-gray-500">
        Belum terdaftar sebagai anggota?{" "}
        <Link href="/register" className="font-bold text-dojo-navy-900 hover:text-dojo-red-600">
          Daftar Anggota Baru
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-gray-100" />}>
      <LoginFormContent />
    </React.Suspense>
  );
}
