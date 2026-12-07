import { requireMember } from "@/lib/auth/session";
import { MemberShell } from "@/components/layout/member-shell";

export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireMember();

  return (
    <MemberShell
      memberName={ctx.member?.full_name ?? ctx.profile.full_name}
      memberCode={ctx.member?.member_code ?? ctx.role.toUpperCase()}
      avatarUrl={ctx.member?.photo_url ?? ctx.profile.avatar_url}
    >
      {children}
    </MemberShell>
  );
}
