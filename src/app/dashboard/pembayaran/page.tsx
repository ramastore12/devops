import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { PaymentsManager } from "@/components/features/payments-manager";
import type { Invoice, Payment } from "@/types/database";

export const metadata = {
  title: "Verifikasi Pembayaran",
};

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const selectedStatus = typeof sp.status === "string" ? sp.status : "";

  const supabase = await createClient();

  let payQuery = supabase
    .from("payments")
    .select("*, members(id, member_code, full_name), invoices(id, invoice_number, amount, status)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (selectedStatus) {
    payQuery = payQuery.eq("status", selectedStatus);
  }

  const [paymentsRes, unpaidRes] = await Promise.all([
    payQuery,
    supabase
      .from("invoices")
      .select("*, members(id, member_code, full_name)")
      .in("status", ["unpaid", "overdue"])
      .order("due_date", { ascending: true }),
  ]);

  return (
    <PaymentsManager
      payments={(paymentsRes.data as unknown as Payment[]) ?? []}
      unpaidInvoices={(unpaidRes.data as unknown as Invoice[]) ?? []}
      selectedStatus={selectedStatus}
    />
  );
}
