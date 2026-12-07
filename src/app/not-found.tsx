import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-dojo-surface px-4 text-center">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-dojo-red-600">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-dojo-navy-950">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-gray-500">
        Halaman yang Anda cari mungkin telah dipindahkan atau alamat URL tidak sesuai.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-dojo-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-dojo-navy-800"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
