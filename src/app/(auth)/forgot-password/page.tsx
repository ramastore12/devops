"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { forgotPasswordAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const formData = new FormData(event.currentTarget);
    const result = await forgotPasswordAction(formData);

    if (result.error) {
      setErrorMsg(result.error);
      toast.error(result.error);
    } else if (result.success) {
      setSuccessMsg(result.success);
      toast.success("Permintaan reset terkirim.");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
          Pemulihan Akun
        </p>
        <h2 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
          Lupa Password
        </h2>
        <p className="text-sm text-gray-500">
          Masukkan email terdaftar Anda untuk menerima tautan pengaturan ulang password.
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
          name="email"
          type="email"
          label="Email Akun"
          placeholder="nama@email.com"
          required
        />
        <Button type="submit" size="lg" loading={loading} className="w-full">
          Kirim Tautan Reset
        </Button>
      </form>

      <div className="border-t border-dojo-border pt-5 text-center text-sm text-gray-500">
        Ingat password Anda?{" "}
        <Link href="/login" className="font-bold text-dojo-navy-900 hover:text-dojo-red-600">
          Kembali ke Login
        </Link>
      </div>
    </div>
  );
}
