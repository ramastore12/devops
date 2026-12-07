"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  CalendarCheck,
  Home,
  LogOut,
  Newspaper,
  Receipt,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DojoImage } from "@/components/ui/dojo-image";
import { logoutAction } from "@/app/(auth)/actions";

interface MemberShellProps {
  memberName: string;
  memberCode: string;
  avatarUrl: string | null;
  children: React.ReactNode;
}

const MEMBER_NAV = [
  { label: "Beranda", href: "/member/dashboard", icon: Home },
  { label: "Absensi", href: "/member/absensi", icon: CalendarCheck },
  { label: "Iuran", href: "/member/iuran", icon: Receipt },
  { label: "Jadwal", href: "/member/jadwal", icon: Calendar },
  { label: "Berita", href: "/member/berita", icon: Newspaper },
  { label: "Profil", href: "/member/profil", icon: User },
];

const MOBILE_BOTTOM_NAV = [
  { label: "Beranda", href: "/member/dashboard", icon: Home },
  { label: "Absen", href: "/member/absensi", icon: CalendarCheck },
  { label: "Iuran", href: "/member/iuran", icon: Receipt },
  { label: "Jadwal", href: "/member/jadwal", icon: Calendar },
  { label: "Profil", href: "/member/profil", icon: User },
];

export function MemberShell({
  memberName,
  memberCode,
  avatarUrl,
  children,
}: MemberShellProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/member/dashboard"
      ? pathname === href
      : pathname.startsWith(href) ||
        (href === "/member/absensi" && pathname.startsWith("/member/riwayat-absensi"));

  return (
    <div className="min-h-screen bg-dojo-surface pb-20 md:pb-8">
      <header className="sticky top-0 z-30 border-b border-dojo-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/member/dashboard" className="flex items-center gap-2.5">
            <div className="relative h-9 w-9 overflow-hidden rounded-xl bg-dojo-navy-900">
              <DojoImage
                src="/img/logo-dark.png"
                alt="SMART DOJO"
                fill
                className="object-contain p-1"
              />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-[0.12em] text-dojo-navy-950">
                SMART DOJO
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-dojo-red-600">
                Portal Siswa
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {MEMBER_NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-xs font-semibold transition",
                    active
                      ? "bg-dojo-navy-900 text-white"
                      : "text-gray-600 hover:bg-gray-100 hover:text-dojo-navy-950"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-dojo-navy-950">{memberName}</p>
              <p className="text-[11px] font-mono text-gray-500">{memberCode}</p>
            </div>
            <Link
              href="/member/profil"
              className="relative h-9 w-9 overflow-hidden rounded-full border border-dojo-border"
            >
              <DojoImage
                src={avatarUrl || "/img/default-avatar.png"}
                alt={memberName}
                fill
                className="object-cover"
              />
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                title="Keluar"
                className="rounded-xl border border-dojo-border p-2 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-dojo-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">{children}</main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-dojo-border bg-white/95 backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold transition",
                  active ? "text-dojo-red-600" : "text-gray-500"
                )}
              >
                <Icon className={cn("h-5 w-5", active ? "stroke-[2.4]" : "stroke-[1.8]")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
