import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { DojoImage } from "@/components/ui/dojo-image";

export function PublicFooter() {
  return (
    <footer className="border-t border-white/10 bg-dojo-navy-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="space-y-4 md:col-span-5">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-white/15 bg-dojo-navy-900">
              <DojoImage
                src="/img/logo-dark.png"
                alt="SMART DOJO"
                fill
                className="object-contain p-1"
              />
            </div>
            <div>
              <p className="text-base font-extrabold tracking-[0.16em]">SMART DOJO</p>
              <p className="text-[11px] uppercase tracking-widest text-dojo-red-500">
                Martial Arts Management Platform
              </p>
            </div>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/65">
            Perguruan bela diri modern yang menggabungkan disiplin latihan tradisional dengan
            manajemen digital untuk absensi, keanggotaan, iuran bulanan, dan perkembangan atlet.
          </p>
        </div>

        <div className="space-y-3 md:col-span-3">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">Navigasi</p>
          <ul className="space-y-2 text-sm text-white/75">
            <li>
              <Link href="/#tentang" className="hover:text-white">
                Tentang Smart Dojo
              </Link>
            </li>
            <li>
              <Link href="/#program" className="hover:text-white">
                Program Latihan
              </Link>
            </li>
            <li>
              <Link href="/jadwal" className="hover:text-white">
                Jadwal Kelas
              </Link>
            </li>
            <li>
              <Link href="/berita" className="hover:text-white">
                Portal Berita
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Login Anggota
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 md:col-span-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">
            Sekretariat Dojo
          </p>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-dojo-red-500" />
              <span>Jl. Gelanggang Olahraga No. 18, Kompleks Sport Center Utama</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-dojo-red-500" />
              <span>+62 812-3456-7890 (Admin Sekretariat)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-dojo-red-500" />
              <span>sekretariat@smartdojo.id</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-white/45">
        © {new Date().getFullYear()} SMART DOJO. Seluruh hak cipta dilindungi.
      </div>
    </footer>
  );
}
