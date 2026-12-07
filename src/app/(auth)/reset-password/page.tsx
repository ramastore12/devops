"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { resetPasswordAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ResetPasswordPage() {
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
    const result = await resetPasswordAction(formData);

    if (result.error) {
      setErrorMsg(result.error);
      toast.error(result.error);
      setLoading(false);
      return;
    }

    setSuccessMsg(result.success ?? "Password berhasil diperbarui.");
    toast.success("Password berhasil diperbarui.");
    setTimeout(() => {
      router.push(result.redirectTo ?? "/login");
    }, 1200);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
          Keamanan Akun
        </p>
        <h2 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
          Buat Password Baru
        </h2>
        <p className="text-sm text-gray-500">
          Gunakan kombinasi minimal 8 karakter dengan huruf besar dan angka.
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
        <Button type="submit" size="lg" loading={loading} className="w-full">
          Simpan Password Baru
        </Button>
      </form>
    </div>
  );
}
