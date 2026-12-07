import { requireAdmin } from "@/lib/auth/session";
import { AdminShell } from "@/components/layout/admin-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireAdmin();

  return (
    <AdminShell
      userName={ctx.profile.full_name}
      userEmail={ctx.email}
      avatarUrl={ctx.profile.avatar_url}
      role={ctx.role}
    >
      {children}
    </AdminShell>
  );
}
