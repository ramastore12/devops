"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireAdmin } from "@/lib/auth/session";
import { generateInvoicesSchema, membershipFeeSchema } from "@/lib/validators/admin";

export interface BillingActionResult {
  error?: string;
  success?: string;
}

export async function createFeeAction(formData: FormData): Promise<BillingActionResult> {
  const ctx = await requireAdmin();

  const parsed = membershipFeeSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    martial_art_id: String(formData.get("martial_art_id") ?? ""),
    amount: formData.get("amount"),
    due_day: formData.get("due_day"),
    description: String(formData.get("description") ?? ""),
    is_active: true,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tarif iuran tidak valid." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("membership_fees")
    .insert({
      name: parsed.data.name,
      martial_art_id: parsed.data.martial_art_id || null,
      amount: parsed.data.amount,
      due_day: parsed.data.due_day,
      description: parsed.data.description || null,
      is_active: true,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "fee.create",
    entityType: "membership_fees",
    entityId: data?.id,
    metadata: parsed.data,
  });

  revalidatePath("/dashboard/iuran");
  return { success: "Tarif iuran bulanan berhasil ditambahkan." };
}

export async function deleteFeeAction(feeId: string): Promise<BillingActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.from("membership_fees").delete().eq("id", feeId);
  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "fee.delete",
    entityType: "membership_fees",
    entityId: feeId,
  });

  revalidatePath("/dashboard/iuran");
  return { success: "Tarif iuran dihapus." };
}

export async function generateMonthlyInvoicesAction(
  formData: FormData
): Promise<BillingActionResult> {
  const ctx = await requireAdmin();

  const parsed = generateInvoicesSchema.safeParse({
    billing_month: formData.get("billing_month"),
    billing_year: formData.get("billing_year"),
    membership_fee_id: String(formData.get("membership_fee_id") ?? ""),
    default_amount: formData.get("default_amount"),
    due_day: formData.get("due_day"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Parameter tagihan tidak valid." };
  }

  const supabase = await createClient();
  const { billing_month, billing_year, membership_fee_id, default_amount, due_day } =
    parsed.data;

  const [membersRes, feesRes, existingRes] = await Promise.all([
    supabase
      .from("members")
      .select("id, martial_art_id")
      .eq("status", "active"),
    supabase.from("membership_fees").select("*").eq("is_active", true),
    supabase
      .from("invoices")
      .select("member_id")
      .eq("billing_month", billing_month)
      .eq("billing_year", billing_year),
  ]);

  const activeMembers = membersRes.data ?? [];
  if (activeMembers.length === 0) {
    return { error: "Tidak ada anggota aktif untuk dibuatkan tagihan." };
  }

  const existingSet = new Set((existingRes.data ?? []).map((i) => i.member_id));
  const fees = feesRes.data ?? [];
  const selectedFee = fees.find((f) => f.id === membership_fee_id);

  const dueDate = `${billing_year}-${String(billing_month).padStart(2, "0")}-${String(
    due_day
  ).padStart(2, "0")}`;

  const toInsert = activeMembers
    .filter((m) => !existingSet.has(m.id))
    .map((m) => {
      const branchFee =
        selectedFee ?? fees.find((f) => f.martial_art_id === m.martial_art_id);
      return {
        member_id: m.id,
        membership_fee_id: branchFee?.id ?? null,
        billing_month,
        billing_year,
        amount: branchFee ? Number(branchFee.amount) : default_amount,
        due_date: dueDate,
        status: "unpaid" as const,
      };
    });

  if (toInsert.length === 0) {
    return {
      success: "Seluruh anggota aktif sudah memiliki tagihan pada periode tersebut.",
    };
  }

  const { error } = await supabase.from("invoices").insert(toInsert);
  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "invoice.bulk_generate",
    entityType: "invoices",
    metadata: { billing_month, billing_year, generated_count: toInsert.length },
  });

  revalidatePath("/dashboard/iuran");
  revalidatePath("/dashboard");
  return {
    success: `${toInsert.length} tagihan periode ${billing_month}/${billing_year} berhasil diterbitkan.`,
  };
}

export async function markOverdueInvoicesAction(): Promise<BillingActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("invoices")
    .update({ status: "overdue" })
    .eq("status", "unpaid")
    .lt("due_date", today)
    .select("id");

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "invoice.sync_overdue",
    entityType: "invoices",
    metadata: { updated_count: data?.length ?? 0 },
  });

  revalidatePath("/dashboard/iuran");
  revalidatePath("/dashboard");
  return {
    success: `${data?.length ?? 0} tagihan melewati jatuh tempo ditandai Terlambat.`,
  };
}

export async function cancelInvoiceAction(invoiceId: string): Promise<BillingActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("invoices")
    .update({ status: "cancelled" })
    .eq("id", invoiceId)
    .neq("status", "paid");

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: "invoice.cancel",
    entityType: "invoices",
    entityId: invoiceId,
  });

  revalidatePath("/dashboard/iuran");
  return { success: "Tagihan dibatalkan." };
}
