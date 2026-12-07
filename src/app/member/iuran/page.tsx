import { createClient } from "@/lib/supabase/server";
import { requireMember } from "@/lib/auth/session";
import { getDojoBankAccount } from "@/lib/payment/bank-account";
import { MemberBillingClient } from "@/components/features/member-billing";
import type { Invoice, Payment } from "@/types/database";

export const metadata = {
  title: "Iuran & Pembayaran",
};

export default async function MemberBillingPage() {
  const ctx = await requireMember();
  const supabase = await createClient();
  const bankAccount = getDojoBankAccount();

  const [invoicesRes, paymentsRes] = ctx.member
    ? await Promise.all([
        supabase
          .from("invoices")
          .select("*")
          .eq("member_id", ctx.member.id)
          .order("billing_year", { ascending: false })
          .order("billing_month", { ascending: false }),
        supabase
          .from("payments")
          .select("*, invoices(invoice_number)")
          .eq("member_id", ctx.member.id)
          .order("created_at", { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <MemberBillingClient
      invoices={(invoicesRes.data as unknown as Invoice[]) ?? []}
      payments={(paymentsRes.data as unknown as Payment[]) ?? []}
      bankAccount={bankAccount}
    />
  );
}
