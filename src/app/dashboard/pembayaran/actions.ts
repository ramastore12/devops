"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireAdmin } from "@/lib/auth/session";
import { directPaymentSchema, verifyPaymentSchema } from "@/lib/validators/admin";

export interface PaymentActionResult {
  error?: string;
  success?: string;
  signedUrl?: string;
}

export async function verifyPaymentAction(
  formData: FormData
): Promise<PaymentActionResult> {
  const ctx = await requireAdmin();

  const parsed = verifyPaymentSchema.safeParse({
    payment_id: String(formData.get("payment_id") ?? ""),
    decision: String(formData.get("decision") ?? ""),
    verification_notes: String(formData.get("verification_notes") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data verifikasi tidak valid." };
  }

  if (parsed.data.decision === "rejected" && !parsed.data.verification_notes) {
    return { error: "Mohon tuliskan alasan penolakan pembayaran." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("payments")
    .update({
      status: parsed.data.decision,
      verification_notes: parsed.data.verification_notes || null,
      verified_by: ctx.userId,
      verified_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.payment_id)
    .eq("status", "pending");

  if (error) return { error: error.message };

  await logActivity({
    actorId: ctx.userId,
    action: `payment.${parsed.data.decision}`,
    entityType: "payments",
    entityId: parsed.data.payment_id,
    metadata: { notes: parsed.data.verification_notes },
  });

  revalidatePath("/dashboard/pembayaran");
  revalidatePath("/dashboard/iuran");
  revalidatePath("/dashboard");

  return {
    success:
      parsed.data.decision === "verified"
        ? "Pembayaran diverifikasi! Status tagihan otomatis berubah menjadi Lunas."
        : "Pembayaran ditolak dan dicatat.",
  };
}

export async function recordDirectPaymentAction(
  formData: FormData
): Promise<PaymentActionResult> {
  const ctx = await requireAdmin();

  const parsed = directPaymentSchema.safeParse({
    invoice_id: String(formData.get("invoice_id") ?? ""),
    payment_method: String(formData.get("payment_method") ?? "cash"),
    amount: formData.get("amount"),
    verification_notes: String(formData.get("verification_notes") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data pembayaran langsung tidak valid." };
  }

  const supabase = await createClient();
  const { data: invoice, error: invError } = await supabase
    .from("invoices")
    .select("id, member_id, status")
    .eq("id", parsed.data.invoice_id)
    .single();

  if (invError || !invoice) {
    return { error: "Tagihan tidak ditemukan." };
  }
  if (invoice.status === "paid") {
    return { error: "Tagihan ini sudah berstatus Lunas." };
  }

  const nowIso = new Date().toISOString();
  const { data: payment, error: payError } = await supabase
    .from("payments")
    .insert({
      invoice_id: invoice.id,
      member_id: invoice.member_id,
      amount: parsed.data.amount,
      payment_method: parsed.data.payment_method,
      status: "verified",
      verification_notes: parsed.data.verification_notes || "Pembayaran langsung di dojo",
      verified_by: ctx.userId,
      verified_at: nowIso,
    })
    .select("id")
    .single();

  if (payError) return { error: payError.message };

  await supabase
    .from("invoices")
    .update({ status: "paid", paid_at: nowIso })
    .eq("id", invoice.id);

  await logActivity({
    actorId: ctx.userId,
    action: "payment.direct_record",
    entityType: "payments",
    entityId: payment?.id,
    metadata: parsed.data,
  });

  revalidatePath("/dashboard/pembayaran");
  revalidatePath("/dashboard/iuran");
  revalidatePath("/dashboard");
  return { success: "Pembayaran langsung berhasil dicatat & tagihan Lunas." };
}

export async function getPaymentProofSignedUrlAction(
  proofPath: string
): Promise<PaymentActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase.storage
    .from("payment-proofs")
    .createSignedUrl(proofPath, 120);

  if (error || !data?.signedUrl) {
    return { error: "Gagal membuka bukti transfer dari storage privat." };
  }

  return { signedUrl: data.signedUrl };
}
