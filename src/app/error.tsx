"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-dojo-surface px-4 text-center">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-dojo-red-600">
        Terjadi Kesalahan Sistem
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-dojo-navy-950">
        Gagal Memuat Halaman
      </h1>
      <p className="mt-2 max-w-md text-sm text-gray-500">
        {error.message || "Terjadi kendala saat memproses permintaan Anda."}
      </p>
      <div className="mt-6">
        <Button onClick={reset} variant="primary">
          Muat Ulang Halaman
        </Button>
      </div>
    </div>
  );
}
