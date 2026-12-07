import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { BillingManager } from "@/components/features/billing-manager";
import type { Invoice, MartialArt, MembershipFee } from "@/types/database";

export const metadata = {
  title: "Manajemen Iuran",
};

export default async function AdminBillingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const now = new Date();

  const selectedMonth = Number(sp.month) || now.getMonth() + 1;
  const selectedYear = Number(sp.year) || now.getFullYear();
  const selectedStatus = typeof sp.status === "string" ? sp.status : "";

  const supabase = await createClient();

  let invQuery = supabase
    .from("invoices")
    .select("*, members(id, member_code, full_name)")
    .eq("billing_month", selectedMonth)
    .eq("billing_year", selectedYear)
    .order("created_at", { ascending: false });

  if (selectedStatus) {
    invQuery = invQuery.eq("status", selectedStatus);
  }

  const [invoicesRes, periodAllRes, feesRes, martialArtsRes] = await Promise.all([
    invQuery,
    supabase
      .from("invoices")
      .select("amount, status")
      .eq("billing_month", selectedMonth)
      .eq("billing_year", selectedYear),
    supabase.from("membership_fees").select("*").order("created_at", { ascending: false }),
    supabase.from("martial_arts").select("*").order("name"),
  ]);

  const periodAll = periodAllRes.data ?? [];
  const totalBilled = periodAll
    .filter((i) => i.status !== "cancelled")
    .reduce((acc, i) => acc + Number(i.amount), 0);
  const totalRevenue = periodAll
    .filter((i) => i.status === "paid")
    .reduce((acc, i) => acc + Number(i.amount), 0);
  const paidCount = periodAll.filter((i) => i.status === "paid").length;
  const pendingCount = periodAll.filter(
    (i) => i.status === "unpaid" || i.status === "overdue"
  ).length;

  return (
    <BillingManager
      invoices={(invoicesRes.data as unknown as Invoice[]) ?? []}
      fees={(feesRes.data as unknown as MembershipFee[]) ?? []}
      martialArts={(martialArtsRes.data as unknown as MartialArt[]) ?? []}
      summary={{ totalRevenue, totalBilled, paidCount, pendingCount }}
      selectedMonth={selectedMonth}
      selectedYear={selectedYear}
      selectedStatus={selectedStatus}
    />
  );
}
