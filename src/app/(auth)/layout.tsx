import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { DojoImage } from "@/components/ui/dojo-image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-dojo-navy-950 p-10 text-white lg:col-span-5 lg:flex">
        <DojoImage
          src="/img/dojo-hero.jpg"
          alt="Latihan SMART DOJO"
          fill
          priority
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dojo-navy-950 via-dojo-navy-950/75 to-dojo-navy-950/50" />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-white/15 bg-dojo-navy-900">
              <DojoImage
                src="/img/logo-dark.png"
                alt="SMART DOJO"
                fill
                className="object-contain p-1"
              />
            </div>
            <span className="text-base font-extrabold tracking-[0.16em]">SMART DOJO</span>
          </Link>
        </div>

        <div className="relative z-10 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur">
            <ShieldCheck className="h-4 w-4 text-dojo-red-500" />
            Sistem Terproteksi Row Level Security
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
            Disiplin di Matras,
            <br />
            <span className="text-dojo-red-500">Presisi di Manajemen.</span>
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-white/70">
            Kelola absensi harian, tagihan iuran bulanan, jadwal kelas, dan perkembangan sabuk
            anggota perguruan dalam satu platform terintegrasi.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-white/50">
          <span>SMART DOJO Platform</span>
          <span>Karate • Taekwondo • Pencak Silat</span>
        </div>
      </div>

      <div className="flex flex-col justify-between bg-white px-5 py-8 sm:px-10 lg:col-span-7 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 transition hover:text-dojo-navy-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <span className="text-xs font-extrabold tracking-[0.14em] text-dojo-navy-950 lg:hidden">
            SMART DOJO
          </span>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">{children}</div>

        <p className="text-center text-xs text-gray-400">
          © {new Date().getFullYear()} SMART DOJO. Seluruh hak cipta dilindungi.
        </p>
      </div>
    </div>
  );
}
