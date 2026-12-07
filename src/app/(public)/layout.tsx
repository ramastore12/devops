import { getAuthContext } from "@/lib/auth/session";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAuthContext();
  const dashboardHref = ctx
    ? ctx.role === "super_admin" || ctx.role === "admin"
      ? "/dashboard"
      : "/member/dashboard"
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar dashboardHref={dashboardHref} />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
