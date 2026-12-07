"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { DojoImage } from "@/components/ui/dojo-image";
import { cn } from "@/lib/utils";

interface PublicNavbarProps {
  dashboardHref: string | null;
}

const LINKS = [
  { label: "Beranda", href: "/" },
  { label: "Program", href: "/#program" },
  { label: "Jadwal", href: "/jadwal" },
  { label: "Berita", href: "/berita" },
  { label: "Kontak", href: "/#kontak" },
];

export function PublicNavbar({ dashboardHref }: PublicNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-dojo-border/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative h-9 w-9 overflow-hidden rounded-xl bg-dojo-navy-950">
            <DojoImage
              src="/img/logo-dark.png"
              alt="Logo SMART DOJO"
              fill
              className="object-contain p-1"
            />
          </div>
          <div>
            <span className="block text-sm font-extrabold tracking-[0.16em] text-dojo-navy-950">
              SMART DOJO
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-dojo-red-600">
              Martial Arts Academy
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : !item.href.includes("#") && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-semibold transition",
                  active
                    ? "bg-dojo-navy-100 text-dojo-navy-950"
                    : "text-gray-600 hover:bg-gray-100 hover:text-dojo-navy-950"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {dashboardHref ? (
            <Link
              href={dashboardHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-dojo-navy-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-dojo-navy-800"
            >
              Buka Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl border border-dojo-border px-4 py-2 text-xs font-bold text-dojo-navy-950 transition hover:bg-gray-50"
              >
                Login Anggota
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-dojo-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-dojo-red-700"
              >
                Gabung Sekarang
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigasi"
          className="rounded-xl border border-dojo-border p-2 text-dojo-navy-950 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-dojo-border bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-1">
            {LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-dojo-navy-950 hover:bg-gray-100"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-dojo-border pt-4">
            {dashboardHref ? (
              <Link
                href={dashboardHref}
                onClick={() => setOpen(false)}
                className="col-span-2 rounded-xl bg-dojo-navy-900 py-2.5 text-center text-xs font-bold text-white"
              >
                Buka Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-dojo-border py-2.5 text-center text-xs font-bold text-dojo-navy-950"
                >
                  Login Anggota
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-dojo-red-600 py-2.5 text-center text-xs font-bold text-white"
                >
                  Gabung Sekarang
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
