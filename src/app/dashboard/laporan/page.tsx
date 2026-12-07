import { format, subDays } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { MONTH_NAMES_ID } from "@/lib/utils";
import { ReportsView } from "@/components/features/reports-view";

export const metadata = {
  title: "Laporan Keseluruhan",
};

export default async function AdminReportsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const thirtyDaysAgo = format(subDays(new Date(), 30), "yyyy-MM-dd");

  const [branchesRes, membersRes, invoicesRes, attendanceRes, logsRes] = await Promise.all([
    supabase.from("martial_arts").select("id, name").order("name"),
    supabase.from("members").select("martial_art_id, status"),
    supabase
      .from("invoices")
      .select("billing_month, billing_year, amount, status")
      .neq("status", "cancelled")
      .order("billing_year", { ascending: false })
      .order("billing_month", { ascending: false }),
    supabase
      .from("attendance")
      .select("status")
      .gte("attendance_date", thirtyDaysAgo),
    supabase
      .from("activity_logs")
      .select("id, action, entity_type, created_at, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const members = membersRes.data ?? [];
  const branchStats = (branchesRes.data ?? []).map((b) => {
    const inBranch = members.filter((m) => m.martial_art_id === b.id);
    return {
      name: b.name,
      activeMembers: inBranch.filter((m) => m.status === "active").length,
      inactiveMembers: inBranch.filter((m) => m.status !== "active").length,
    };
  });

  const invoices = invoicesRes.data ?? [];
  const periodMap = new Map<
    string,
    { totalInvoices: number; paidAmount: number; unpaidAmount: number }
  >();

  let totalVerifiedRevenue = 0;
  let totalOutstanding = 0;

  for (const inv of invoices) {
    const key = `${MONTH_NAMES_ID[inv.billing_month - 1]} ${inv.billing_year}`;
    const curr = periodMap.get(key) ?? { totalInvoices: 0, paidAmount: 0, unpaidAmount: 0 };
    curr.totalInvoices += 1;
    if (inv.status === "paid") {
      curr.paidAmount += Number(inv.amount);
      totalVerifiedRevenue += Number(inv.amount);
    } else {
      curr.unpaidAmount += Number(inv.amount);
      totalOutstanding += Number(inv.amount);
    }
    periodMap.set(key, curr);
  }

  const financeRows = Array.from(periodMap.entries()).map(([period, val]) => ({
    period,
    ...val,
  }));

  const att = attendanceRes.data ?? [];
  const hadirCount = att.filter((a) => a.status === "hadir").length;
  const attendanceRate = att.length > 0 ? Math.round((hadirCount / att.length) * 100) : 0;

  const auditLogs = (logsRes.data ?? []).map((l) => {
    const actor = l.profiles as unknown as { full_name: string } | null;
    return {
      id: l.id,
      action: l.action,
      entity_type: l.entity_type,
      actor_name: actor?.full_name ?? "Sistem",
      created_at: format(new Date(l.created_at), "dd/MM/yyyy HH:mm"),
    };
  });

  return (
    <ReportsView
      branchStats={branchStats}
      financeRows={financeRows}
      auditLogs={auditLogs}
      attendanceRate={attendanceRate}
      totalVerifiedRevenue={totalVerifiedRevenue}
      totalOutstanding={totalOutstanding}
    />
  );
}
