import Link from "next/link";
import { format } from "date-fns";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DAY_NAMES_ID } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { DojoImage } from "@/components/ui/dojo-image";
import type { ClassSchedule, MartialArt, NewsArticle } from "@/types/database";

export default async function LandingPage() {
  const supabase = await createClient();

  const [branchesRes, schedulesRes, newsRes] = await Promise.all([
    supabase
      .from("martial_arts")
      .select("*")
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("class_schedules")
      .select("*, classes(name, location, instructor_name, martial_arts(name))")
      .eq("is_active", true)
      .order("day_of_week")
      .order("start_time")
      .limit(6),
    supabase
      .from("news")
      .select("*, news_categories(*)")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(3),
  ]);

  const branches = (branchesRes.data as unknown as MartialArt[]) ?? [];
  const schedules = (schedulesRes.data as unknown as ClassSchedule[]) ?? [];
  const news = (newsRes.data as unknown as NewsArticle[]) ?? [];

  const advantages = [
    {
      icon: Award,
      title: "Kurikulum Berjenjang & Pelatih Bersertifikat",
      desc: "Pembinaan terstruktur dari sabuk putih hingga tingkat DAN bersama pelatih berlisensi nasional.",
    },
    {
      icon: Smartphone,
      title: "Absensi & Portal Siswa Digital",
      desc: "Check-in latihan langsung dari smartphone, pantau persentase kehadiran, dan riwayat kenaikan sabuk.",
    },
    {
      icon: ShieldCheck,
      title: "Transparansi Iuran Terverifikasi",
      desc: "Tagihan bulanan otomatis, unggah bukti transfer aman, dan rekap pembayaran rapi setiap bulan.",
    },
    {
      icon: Users,
      title: "Komunitas Disiplin & Berprestasi",
      desc: "Lingkungan latihan suportif untuk anak-anak, remaja, dewasa, hingga kelas persiapan kejuaraan.",
    },
  ];

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-dojo-navy-950 text-white">
        <DojoImage
          src="/img/dojo-hero.jpg"
          alt="Atmosfer latihan SMART DOJO"
          fill
          priority
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dojo-navy-950 via-dojo-navy-950/90 to-dojo-navy-950/55" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-dojo-red-500" />
              Akademi & Manajemen Bela Diri Modern
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Bangun Karakter,
              <br />
              Teknik &amp; Prestasi di{" "}
              <span className="text-dojo-red-500">SMART DOJO</span>.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Perguruan bela diri Karate, Taekwondo, dan Pencak Silat yang dikelola secara
              profesional dengan sistem absensi digital, jadwal terpadu, dan transparansi iuran
              anggota.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-dojo-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-dojo-red-700"
              >
                Gabung Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/jadwal"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Calendar className="h-4 w-4" />
                Lihat Jadwal
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-white/80 transition hover:text-white"
              >
                Login Anggota →
              </Link>
            </div>
          </div>

          {/* Metric Strip */}
          <div className="mt-14 grid max-w-3xl grid-cols-3 gap-4 border-t border-white/15 pt-8 sm:gap-8">
            <div>
              <p className="text-2xl font-extrabold sm:text-3xl">{branches.length || 3}+</p>
              <p className="mt-0.5 text-xs text-white/60 sm:text-sm">Cabang Bela Diri</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold sm:text-3xl">{schedules.length || 8}+</p>
              <p className="mt-0.5 text-xs text-white/60 sm:text-sm">Sesi Latihan / Pekan</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold sm:text-3xl">100%</p>
              <p className="mt-0.5 text-xs text-white/60 sm:text-sm">Absensi &amp; Iuran Digital</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TENTANG SMART DOJO */}
      <section id="tentang" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-dojo-navy-900 shadow-card">
              <DojoImage
                src="/img/dojo-training.jpg"
                alt="Sesi latihan bersama SMART DOJO"
                fill
                className="object-cover"
                fallbackLabel="SMART DOJO TRAINING"
              />
            </div>
            <div className="mt-4 flex items-center gap-4 rounded-2xl border border-dojo-border bg-white p-4 shadow-card sm:absolute sm:-bottom-6 sm:right-6 sm:mt-0 sm:max-w-xs">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-dojo-navy-900">
                <DojoImage
                  src="/img/instructor.jpg"
                  alt="Kepala Pelatih SMART DOJO"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-dojo-red-600">
                  Tim Pelatih Senior
                </p>
                <p className="text-sm font-extrabold text-dojo-navy-950">
                  Berlisensi Nasional &amp; Aktif Membina Atlet
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6 lg:pl-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-dojo-red-600">
              Tentang Smart Dojo
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-dojo-navy-950 sm:text-4xl">
              Tradisi Bela Diri yang Terukur, Transparan, dan Siap Masa Depan
            </h2>
            <p className="text-sm leading-relaxed text-gray-600 sm:text-base">
              SMART DOJO hadir menjawab kebutuhan perguruan modern. Setiap latihan tidak hanya
              membentuk kekuatan fisik dan mental, tetapi juga terdokumentasi rapi mulai dari
              kehadiran siswa, progres tingkatan sabuk, hingga administrasi iuran bulanan.
            </p>
            <ul className="space-y-3 pt-2 text-sm text-dojo-navy-950">
              {[
                "Fasilitas matras standar kompetisi dan ruang latihan aman untuk semua usia.",
                "Pemantauan kehadiran dan syarat Ujian Kenaikan Tingkat (UKT) secara transparan.",
                "Akses portal khusus bagi siswa dan orang tua langsung melalui perangkat mobile.",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-dojo-red-600" />
                  <span className="font-medium">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. PROGRAM LATIHAN */}
      <section id="program" className="border-y border-dojo-border bg-dojo-surface py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-dojo-red-600">
                Disiplin Bela Diri
              </p>
              <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-dojo-navy-950">
                Program Latihan Unggulan
              </h2>
            </div>
            <Link
              href="/register"
              className="text-sm font-bold text-dojo-navy-900 hover:text-dojo-red-600"
            >
              Daftar Kelas Sekarang →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="group overflow-hidden rounded-2xl border border-dojo-border bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-dojo-navy-900">
                  <DojoImage
                    src={branch.image_path || "/img/martial-arts.jpg"}
                    alt={branch.name}
                    fill
                    className="object-cover transition duration-300 group-hover:scale-105"
                    fallbackLabel={branch.name}
                  />
                </div>
                <div className="p-6">
                  <Badge variant="navy">Program Aktif</Badge>
                  <h3 className="mt-3 text-xl font-extrabold text-dojo-navy-950">
                    {branch.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    {branch.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. JADWAL KELAS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-dojo-red-600">
              Jadwal Rutin
            </p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-dojo-navy-950">
              Jadwal Latihan Mingguan
            </h2>
          </div>
          <Link
            href="/jadwal"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-dojo-red-600 hover:text-dojo-red-700"
          >
            Lihat Kalender Lengkap
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {schedules.map((sch) => (
            <div
              key={sch.id}
              className="rounded-2xl border border-dojo-border bg-white p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <Badge variant="red">{DAY_NAMES_ID[sch.day_of_week]}</Badge>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-dojo-navy-900">
                  <Clock className="h-3.5 w-3.5" />
                  {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)}
                </span>
              </div>
              <h3 className="mt-3 text-base font-extrabold text-dojo-navy-950">
                {sch.classes?.name}
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Pelatih: {sch.classes?.instructor_name}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-gray-600">
                <MapPin className="h-3.5 w-3.5 text-dojo-red-600" />
                {sch.location_override || sch.classes?.location}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. KEUNGGULAN DOJO */}
      <section className="bg-dojo-navy-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-dojo-red-500">
              Keunggulan Kami
            </p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Mengapa Memilih SMART DOJO?
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map((adv) => {
              const Icon = adv.icon;
              return (
                <div
                  key={adv.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-dojo-red-600 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{adv.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">{adv.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. BERITA TERBARU */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-dojo-red-600">
              Portal Informasi
            </p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-dojo-navy-950">
              Berita &amp; Agenda Terbaru
            </h2>
          </div>
          <Link
            href="/berita"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-dojo-navy-900 hover:text-dojo-red-600"
          >
            Semua Berita
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {news.map((article) => (
            <Link key={article.id} href={`/berita/${article.slug}`} className="group">
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-dojo-border bg-white shadow-card transition group-hover:-translate-y-1 group-hover:shadow-card-hover">
                <div className="relative aspect-[16/9] bg-dojo-navy-900">
                  <DojoImage
                    src={article.thumbnail_url || "/img/dojo-training.jpg"}
                    alt={article.title}
                    fill
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                    <Badge variant="navy">{article.news_categories?.name ?? "Info Dojo"}</Badge>
                    <span>
                      {format(
                        new Date(article.published_at ?? article.created_at),
                        "dd MMM yyyy"
                      )}
                    </span>
                  </div>
                  <h3 className="line-clamp-2 text-base font-extrabold text-dojo-navy-950 group-hover:text-dojo-red-600">
                    {article.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-gray-500">
                    {article.excerpt}
                  </p>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. KONTAK & CTA */}
      <section id="kontak" className="border-t border-dojo-border bg-dojo-surface py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 rounded-3xl bg-dojo-navy-950 p-8 text-white shadow-2xl sm:p-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-dojo-red-500">
                Mulai Perjalanan Anda
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Siap Bergabung di Matras Bersama SMART DOJO?
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-white/70">
                Daftarkan diri atau putra-putri Anda hari ini dan nikmati kemudahan manajemen
                latihan, jadwal, dan progres sabuk dalam satu aplikasi.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-dojo-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-dojo-red-700"
                >
                  Gabung Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 text-sm font-bold text-white hover:bg-white/10"
                >
                  Login Anggota
                </Link>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6 text-sm lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">
                Informasi Kontak
              </p>
              <p className="flex items-start gap-2.5 text-white/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-dojo-red-500" />
                Jl. Gelanggang Olahraga No. 18, Kompleks Sport Center Utama
              </p>
              <p className="flex items-center gap-2.5 text-white/85">
                <Phone className="h-4 w-4 shrink-0 text-dojo-red-500" />
                +62 812-3456-7890
              </p>
              <p className="flex items-center gap-2.5 text-white/85">
                <Mail className="h-4 w-4 shrink-0 text-dojo-red-500" />
                sekretariat@smartdojo.id
              </p>
              <p className="pt-2 text-xs text-white/55">
                Jam Operasional Sekretariat: Senin – Sabtu, 08.00 – 21.00 WIB
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
