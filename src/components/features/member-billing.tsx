"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Landmark,
  Receipt,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  getMemberProofSignedUrlAction,
  submitPaymentProofAction,
} from "@/app/member/iuran/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { MONTH_NAMES_ID, formatRupiah } from "@/lib/utils";
import type { DojoBankAccount } from "@/lib/payment/bank-account";
import type { Invoice, InvoiceStatus, Payment, PaymentStatus } from "@/types/database";

interface MemberBillingProps {
  invoices: Invoice[];
  payments: Payment[];
  bankAccount: DojoBankAccount;
}

const INV_BADGE: Record<InvoiceStatus, { label: string; variant: "success" | "warning" | "red" | "muted" }> = {
  paid: { label: "Lunas", variant: "success" },
  unpaid: { label: "Belum Dibayar", variant: "warning" },
  overdue: { label: "Terlambat", variant: "red" },
  cancelled: { label: "Dibatalkan", variant: "muted" },
};

const PAY_BADGE: Record<PaymentStatus, { label: string; variant: "warning" | "success" | "red" }> = {
  pending: { label: "Menunggu Verifikasi Admin", variant: "warning" },
  verified: { label: "Terverifikasi", variant: "success" },
  rejected: { label: "Ditolak", variant: "red" },
};

export function MemberBillingClient({
  invoices,
  payments,
  bankAccount,
}: MemberBillingProps) {
  const router = useRouter();
  const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const pendingInvoiceIds = new Set(
    payments.filter((p) => p.status === "pending").map((p) => p.invoice_id)
  );

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText(bankAccount.accountNumber.replace(/\s+/g, ""));
      toast.success("Nomor rekening disalin.");
    } catch {
      toast.error("Gagal menyalin nomor rekening.");
    }
  }

  async function handleSubmitProof(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await submitPaymentProofAction(new FormData(e.currentTarget));
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setSelectedInvoice(null);
      router.refresh();
    }
  }

  async function openProof(path: string) {
    const res = await getMemberProofSignedUrlAction(path);
    if (res.error || !res.signedUrl) {
      toast.error(res.error ?? "Gagal membuka file.");
      return;
    }
    window.open(res.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
          Keuangan Anggota
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
          Tagihan Iuran & Riwayat Pembayaran
        </h1>
        <p className="text-sm text-gray-500">
          Transfer ke rekening resmi dojo lalu unggah bukti transfer untuk diverifikasi bendahara.
        </p>
      </div>

      {/* Info Rekening Pembayaran Manual */}
      <Card className="border-dojo-navy-900/15 bg-dojo-navy-950 p-5 text-white">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-dojo-red-600 text-white">
              <Landmark className="h-5 w-5" />
            </div>
            <div className="space-y-1 text-xs sm:text-sm">
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/60">
                Rekening Resmi Pembayaran ({bankAccount.bankName})
              </p>
              <p className="font-mono text-lg font-extrabold tracking-wide text-white sm:text-xl">
                {bankAccount.accountNumber}
              </p>
              <p className="text-xs text-white/80">a.n. {bankAccount.accountHolder}</p>
              <p className="pt-1 text-xs text-white/65">{bankAccount.paymentNote}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={copyAccountNumber}
            className="shrink-0"
          >
            <Copy className="h-3.5 w-3.5" />
            Salin No. Rekening
          </Button>
        </div>
      </Card>

      {/* Daftar Tagihan */}
      <div className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-dojo-navy-900">
          Daftar Tagihan Iuran ({invoices.length})
        </h2>

        {invoices.length === 0 ? (
          <EmptyState
            icon={<Receipt className="h-6 w-6" />}
            title="Belum ada tagihan iuran"
            description="Tagihan bulanan Anda akan muncul di sini setelah diterbitkan pengurus."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {invoices.map((inv) => {
              const st = INV_BADGE[inv.status];
              const isWaiting = pendingInvoiceIds.has(inv.id);
              const canPay =
                (inv.status === "unpaid" || inv.status === "overdue") && !isWaiting;

              return (
                <Card key={inv.id} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-gray-500">{inv.invoice_number}</p>
                        <h3 className="mt-0.5 text-base font-extrabold text-dojo-navy-950">
                          Iuran {MONTH_NAMES_ID[inv.billing_month - 1]} {inv.billing_year}
                        </h3>
                      </div>
                      <Badge variant={isWaiting ? "warning" : st.variant}>
                        {isWaiting ? "Menunggu Verifikasi" : st.label}
                      </Badge>
                    </div>

                    <p className="mt-3 text-2xl font-extrabold text-dojo-navy-950">
                      {formatRupiah(Number(inv.amount))}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Jatuh tempo: <strong>{inv.due_date}</strong>
                    </p>
                  </div>

                  <div className="mt-4 border-t border-dojo-border pt-3">
                    {canPay ? (
                      <Button
                        variant="accent"
                        size="md"
                        className="w-full"
                        onClick={() => setSelectedInvoice(inv)}
                      >
                        <Upload className="h-4 w-4" />
                        Upload Bukti Transfer
                      </Button>
                    ) : isWaiting ? (
                      <div className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 py-2.5 text-xs font-bold text-amber-800">
                        <Clock className="h-4 w-4" />
                        Bukti terkirim — Menunggu verifikasi admin
                      </div>
                    ) : inv.status === "paid" ? (
                      <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 py-2.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Lunas{" "}
                        {inv.paid_at ? `(${format(new Date(inv.paid_at), "dd/MM/yyyy")})` : ""}
                      </div>
                    ) : (
                      <p className="text-center text-xs text-gray-400">Tagihan dibatalkan</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Riwayat Pembayaran */}
      <div className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-dojo-navy-900">
          Riwayat Transaksi Pembayaran ({payments.length})
        </h2>

        {payments.length === 0 ? (
          <Card className="p-6 text-center text-sm text-gray-500">
            Belum ada riwayat pengiriman pembayaran.
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-dojo-border bg-gray-50 text-xs font-bold uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3">Tanggal</th>
                    <th className="px-5 py-3">Invoice</th>
                    <th className="px-5 py-3">Nominal</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Bukti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dojo-border/60">
                  {payments.map((pay) => {
                    const st = PAY_BADGE[pay.status];
                    return (
                      <tr key={pay.id}>
                        <td className="px-5 py-3 text-xs text-gray-600">
                          {format(new Date(pay.created_at), "dd/MM/yyyy HH:mm")}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs font-bold text-dojo-navy-950">
                          {pay.invoices?.invoice_number ?? "-"}
                        </td>
                        <td className="px-5 py-3 font-bold text-dojo-navy-950">
                          {formatRupiah(Number(pay.amount))}
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant={st.variant}>{st.label}</Badge>
                          {pay.verification_notes ? (
                            <p className="mt-1 text-xs text-gray-500">
                              Catatan: {pay.verification_notes}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {pay.proof_url ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openProof(pay.proof_url!)}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Lihat
                            </Button>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Modal Upload Bukti */}
      <Modal
        open={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title="Upload Bukti Transfer Iuran"
        description={
          selectedInvoice
            ? `${selectedInvoice.invoice_number} — ${formatRupiah(
                Number(selectedInvoice.amount)
              )}`
            : undefined
        }
      >
        {selectedInvoice ? (
          <form onSubmit={handleSubmitProof} className="space-y-4">
            <input type="hidden" name="invoice_id" value={selectedInvoice.id} />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Metode Pembayaran
              </label>
              <select
                name="payment_method"
                defaultValue="bank_transfer"
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="bank_transfer">Transfer Bank</option>
                <option value="qris">QRIS</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                File Bukti Transfer (JPG, PNG, WebP, atau PDF — Maks 4 MB)
              </label>
              <input
                type="file"
                name="proof"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                required
                className="block w-full rounded-xl border border-dojo-border bg-white px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-dojo-navy-100 file:px-3 file:py-1.5 file:font-semibold file:text-dojo-navy-900"
              />
            </div>

            <Input
              name="paid_by_notes"
              label="Catatan Pengirim (Opsional)"
              placeholder="Contoh: Transfer a.n. Budi Santoso via Mobile Banking"
            />

            <div className="flex justify-end gap-2 border-t border-dojo-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedInvoice(null)}
              >
                Batal
              </Button>
              <Button type="submit" variant="accent" loading={submitting}>
                <Upload className="h-4 w-4" />
                Kirim Bukti Pembayaran
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
