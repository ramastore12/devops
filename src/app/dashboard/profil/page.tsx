import { requireAdmin } from "@/lib/auth/session";
import { ProfileSettings } from "@/components/features/profile-settings";

export const metadata = {
  title: "Profil Saya",
};

export default async function AdminProfilePage() {
  const ctx = await requireAdmin();
  return <ProfileSettings profile={ctx.profile} member={ctx.member} />;
}
