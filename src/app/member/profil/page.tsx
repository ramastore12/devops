import { requireMember } from "@/lib/auth/session";
import { ProfileSettings } from "@/components/features/profile-settings";

export const metadata = {
  title: "Profil Anggota",
};

export default async function MemberProfilePage() {
  const ctx = await requireMember();
  return <ProfileSettings profile={ctx.profile} member={ctx.member} />;
}
