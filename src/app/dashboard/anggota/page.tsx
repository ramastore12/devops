import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { MembersManager, type MemberWithClasses } from "@/components/features/members-manager";
import type { DojoClass, MartialArt } from "@/types/database";

export const metadata = {
  title: "Manajemen Anggota",
};

const PAGE_SIZE = 10;

export default async function AdminMembersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;

  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const branch = typeof sp.branch === "string" ? sp.branch : "";
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : "1") || 1);

  const supabase = await createClient();

  let query = supabase
    .from("members")
    .select("*, martial_arts(*), class_members(class_id)", { count: "exact" })
    .order("created_at", { ascending: false });

  if (q) {
    query = query.or(`full_name.ilike.%${q}%,member_code.ilike.%${q}%,phone.ilike.%${q}%`);
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (branch) {
    query = query.eq("martial_art_id", branch);
  }

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const [membersRes, martialArtsRes, classesRes] = await Promise.all([
    query.range(from, to),
    supabase.from("martial_arts").select("*").order("name"),
    supabase.from("classes").select("*").eq("status", "active").order("name"),
  ]);

  const members: MemberWithClasses[] = (membersRes.data ?? []).map((row) => {
    const classLinks = (row.class_members as unknown as { class_id: string }[]) ?? [];
    return {
      ...(row as unknown as MemberWithClasses),
      enrolled_class_ids: classLinks.map((c) => c.class_id),
    };
  });

  return (
    <MembersManager
      members={members}
      totalCount={membersRes.count ?? 0}
      page={page}
      pageSize={PAGE_SIZE}
      martialArts={(martialArtsRes.data as unknown as MartialArt[]) ?? []}
      classes={(classesRes.data as unknown as DojoClass[]) ?? []}
      initialSearch={q}
      initialStatus={status}
      initialBranch={branch}
    />
  );
}
