"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { logActivity, requireMember } from "@/lib/auth/session";

export interface MemberPaymentResult {
  error?: string;
  success?: string;
  signedUrl?: string;
}

const ALLOWED_PROOF_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
const MAX_PROOF_BYTES = 4 * 1024 * 1024;

const submitProofSchema = z.object({
  invoice_id: z.string().uuid("Tagihan tidak valid."),
  payment_method: z.enum(["bank_transfer", "qris"]),
  paid_by_notes: z.string().trim().max(250).optional().or(z.literal("")),
});

export async function submitPaymentProofAction(
  formData: FormData
): Promise<MemberPaymentResult> {
  const ctx = await requireMember();
  if (!ctx.member) {
    return { error: "Data keanggotaan tidak ditemukan." };
  }

  const parsed = submitProofSchema.safeParse({
    invoice_id: String(formData.get("invoice_id") ?? ""),
    payment_method: String(formData.get("payment_method") ?? "bank_transfer"),
    paid_by_notes: String(formData.get("paid_by_notes") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data pembayaran tidak valid." };
  }

  const file = formData.get("proof") as File | null;
  if (!file || file.size === 0) {
    return { error: "Wajib mengunggah bukti transfer (JPG, PNG, WebP, atau PDF)." };
  }
  if (!ALLOWED_PROOF_TYPES.includes(file.type)) {
    return { error: "Format bukti transfer harus JPG, PNG, WebP, atau PDF." };
  }
  if (file.size > MAX_PROOF_BYTES) {
    return { error: "Ukuran file bukti transfer maksimal 4 MB." };
  }

  const supabase = await createClient();

  const { data: invoice, error: invErr } = await supabase
    .from("invoices")
    .select("id, member_id, amount, status, invoice_number")
    .eq("id", parsed.data.invoice_id)
    .eq("member_id", ctx.member.id)
    .single();

  if (invErr || !invoice) {
    return { error: "Tagihan tidak ditemukan atau bukan milik Anda." };
  }
  if (invoice.status === "paid") {
    return { error: "Tagihan ini sudah berstatus Lunas." };
  }
  if (invoice.status === "cancelled") {
    return { error: "Tagihan ini sudah dibatalkan." };
  }

  const { data: existingPending } = await supabase
    .from("payments")
    .select("id")
    .eq("invoice_id", invoice.id)
    .eq("status", "pending")
    .maybeSingle();

  if (existingPending) {
    return {
      error:
        "Bukti pembayaran untuk tagihan ini sudah terkirim dan sedang menunggu verifikasi admin.",
    };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const storagePath = `${ctx.userId}/proof-${invoice.id}-${Date.now()}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from("payment-proofs")
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadErr) {
    return { error: `Gagal mengunggah bukti transfer: ${uploadErr.message}` };
  }

  // Status SELALU 'pending' — hanya admin yang dapat memverifikasi menjadi Lunas
  const { data: payment, error: payErr } = await supabase
    .from("payments")
    .insert({
      invoice_id: invoice.id,
      member_id: ctx.member.id,
      amount: invoice.amount,
      payment_method: parsed.data.payment_method,
      proof_url: storagePath,
      status: "pending",
      paid_by_notes: parsed.data.paid_by_notes || null,
    })
    .select("id")
    .single();

  if (payErr) {
    return { error: `Gagal menyimpan transaksi: ${payErr.message}` };
  }

  await logActivity({
    actorId: ctx.userId,
    action: "payment.member_upload_proof",
    entityType: "payments",
    entityId: payment?.id,
    metadata: { invoice_number: invoice.invoice_number, amount: invoice.amount },
  });

  revalidatePath("/member/iuran");
  revalidatePath("/member/dashboard");
  revalidatePath("/dashboard/pembayaran");
  return {
    success:
      "Bukti transfer berhasil diunggah. Status akan berubah menjadi Lunas setelah diverifikasi admin.",
  };
}

export async function getMemberProofSignedUrlAction(
  proofPath: string
): Promise<MemberPaymentResult> {
  await requireMember();
  const supabase = await createClient();

  const { data, error } = await supabase.storage
    .from("payment-proofs")
    .createSignedUrl(proofPath, 120);

  if (error || !data?.signedUrl) {
    return { error: "Gagal membuka bukti transfer." };
  }

  return { signedUrl: data.signedUrl };
}
