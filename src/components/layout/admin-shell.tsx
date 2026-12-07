"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Calendar,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Newspaper,
  Receipt,
  Settings,
  Shield,
  User,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DojoImage } from "@/components/ui/dojo-image";
import { logoutAction } from "@/app/(auth)/actions";
import type { RoleName } from "@/types/database";

interface AdminShellProps {
  userName: string;
  userEmail: string;
  avatarUrl: string | null;
  role: RoleName;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Operasional",
    items: [
      { label: "Ringkasan", href: "/dashboard", icon: LayoutDashboard },
      { label: "Anggota", href: "/dashboard/anggota", icon: Users },
      { label: "Absensi", href: "/dashboard/absensi", icon: CalendarCheck },
      { label: "Jadwal Kelas", href: "/dashboard/jadwal", icon: Calendar },
    ],
  },
  {
    title: "Keuangan",
    items: [
      { label: "Tagihan Iuran", href: "/dashboard/iuran", icon: Receipt },
      { label: "Verifikasi Bayar", href: "/dashboard/pembayaran", icon: CreditCard },
      { label: "Laporan", href: "/dashboard/laporan", icon: BarChart3 },
    ],
  },
  {
    title: "Informasi & Sistem",
    items: [
      { label: "Berita Dojo", href: "/dashboard/berita", icon: Newspaper },
      { label: "Pengumuman", href: "/dashboard/pengumuman", icon: Megaphone },
      {
        label: "Pengaturan",
        href: "/dashboard/pengaturan",
        icon: Settings,
        superAdminOnly: true,
      },
      { label: "Profil Saya", href: "/dashboard/profil", icon: User },
    ],
  },
];

export function AdminShell({
  userName,
  userEmail,
  avatarUrl,
  role,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-dojo-navy-950 text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-white/15 bg-dojo-navy-900">
            <DojoImage
              src="/img/logo-dark.png"
              alt="Logo SMART DOJO"
              fill
              className="object-contain p-1"
            />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em] text-white">
              SMART DOJO
            </p>
            <p className="text-[10px] font-medium uppercase tracking-widest text-white/50">
              Command Center
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.superAdminOnly || role === "super_admin"
          );
          return (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                {group.title}
              </p>
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                        active
                          ? "bg-dojo-red-600 text-white shadow-sm"
                          : "text-white/70 hover:bg-white/8 hover:text-white"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-white" : "text-white/50 group-hover:text-white"
                        )}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/15">
            <DojoImage
              src={avatarUrl || "/img/default-avatar.png"}
              alt={userName}
              fill
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{userName}</p>
            <p className="flex items-center gap-1 text-[11px] text-white/55">
              <Shield className="h-3 w-3 text-dojo-red-500" />
              {role === "super_admin" ? "Super Admin" : "Admin Dojo"}
            </p>
          </div>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-white/80 transition hover:border-dojo-red-500/60 hover:bg-dojo-red-600/20 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar Sistem
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-dojo-surface">
      <aside className="hidden w-64 shrink-0 lg:fixed lg:inset-y-0 lg:block">
        {renderSidebarContent()}
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-dojo-obsidian/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-dojo-border bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl border border-dojo-border p-2 text-dojo-navy-900 hover:bg-gray-50 lg:hidden"
              aria-label="Buka navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Manajemen Perguruan
              </p>
              <p className="text-sm font-bold text-dojo-navy-950">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="rounded-xl border border-dojo-border px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Lihat Web Publik
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
