"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Plus,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  getPaymentProofSignedUrlAction,
  recordDirectPaymentAction,
  verifyPaymentAction,
} from "@/app/dashboard/pembayaran/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatRupiah } from "@/lib/utils";
import type { Invoice, Payment, PaymentStatus } from "@/types/database";

interface PaymentsManagerProps {
  payments: Payment[];
  unpaidInvoices: Invoice[];
  selectedStatus: string;
}

const PAY_BADGE: Record<PaymentStatus, { label: string; variant: "warning" | "success" | "red" }> = {
  pending: { label: "Menunggu Verifikasi", variant: "warning" },
  verified: { label: "Terverifikasi", variant: "success" },
  rejected: { label: "Ditolak", variant: "red" },
};

export function PaymentsManager({
  payments,
  unpaidInvoices,
  selectedStatus,
}: PaymentsManagerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [reviewing, setReviewing] = React.useState<Payment | null>(null);
  const [directOpen, setDirectOpen] = React.useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const selectedInvoice = unpaidInvoices.find((i) => i.id === selectedInvoiceId);

  function setFilter(status: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (status) params.set("status", status);
    else params.delete("status");
    router.push(`/dashboard/pembayaran?${params.toString()}`);
  }

  async function openProof(path: string) {
    const res = await getPaymentProofSignedUrlAction(path);
    if (res.error || !res.signedUrl) {
      toast.error(res.error ?? "Gagal membuka bukti transfer.");
      return;
    }
    window.open(res.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleReview(decision: "verified" | "rejected", notes: string) {
    if (!reviewing) return;
    setSubmitting(true);
    const fd = new FormData();
    fd.set("payment_id", reviewing.id);
    fd.set("decision", decision);
    fd.set("verification_notes", notes);

    const res = await verifyPaymentAction(fd);
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setReviewing(null);
      router.refresh();
    }
  }

  async function handleDirectSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await recordDirectPaymentAction(new FormData(e.currentTarget));
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setDirectOpen(false);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Verifikasi Transaksi
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Verifikasi Pembayaran Iuran
          </h1>
          <p className="text-sm text-gray-500">
            Bukti transfer anggota wajib diverifikasi admin sebelum tagihan dinyatakan Lunas.
          </p>
        </div>

        <Button variant="primary" onClick={() => setDirectOpen(true)}>
          <Plus className="h-4 w-4" />
          Catat Bayar Tunai / Langsung
        </Button>
      </div>

      {/* Filter Status */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: "", label: "Semua" },
          { value: "pending", label: "Menunggu Verifikasi" },
          { value: "verified", label: "Terverifikasi" },
          { value: "rejected", label: "Ditolak" },
        ].map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={selectedStatus === item.value ? "primary" : "outline"}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="Tidak ada data transaksi pembayaran"
          description="Transaksi transfer dari portal siswa atau pembayaran langsung akan tampil di sini."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-dojo-border bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Tanggal</th>
                  <th className="px-5 py-3.5">Anggota & Invoice</th>
                  <th className="px-5 py-3.5">Metode & Nominal</th>
                  <th className="px-5 py-3.5">Bukti</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dojo-border/70">
                {payments.map((pay) => {
                  const st = PAY_BADGE[pay.status];
                  return (
                    <tr key={pay.id} className="hover:bg-gray-50/60">
                      <td className="px-5 py-3.5 text-xs text-gray-600">
                        {format(new Date(pay.created_at), "dd/MM/yyyy HH:mm")}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-dojo-navy-950">
                          {pay.members?.full_name ?? "-"}
                        </p>
                        <p className="font-mono text-xs text-gray-500">
                          {pay.invoices?.invoice_number ?? "-"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-dojo-navy-950">
                          {formatRupiah(Number(pay.amount))}
                        </p>
                        <p className="text-xs uppercase text-gray-500">{pay.payment_method}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        {pay.proof_url ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openProof(pay.proof_url!)}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Lihat Bukti
                          </Button>
                        ) : (
                          <span className="text-xs text-gray-400">Tanpa lampiran</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={st.variant}>{st.label}</Badge>
                        {pay.verification_notes ? (
                          <p className="mt-1 max-w-[180px] truncate text-[11px] text-gray-500">
                            {pay.verification_notes}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {pay.status === "pending" ? (
                          <Button size="sm" variant="accent" onClick={() => setReviewing(pay)}>
                            <FileCheck2 className="h-3.5 w-3.5" />
                            Verifikasi
                          </Button>
                        ) : (
                          <span className="text-xs text-gray-400">Selesai</span>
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

      {/* Modal Verifikasi Pembayaran */}
      <ReviewPaymentModal
        key={reviewing?.id ?? "closed"}
        payment={reviewing}
        submitting={submitting}
        onClose={() => setReviewing(null)}
        onOpenProof={openProof}
        onSubmit={handleReview}
      />

      {/* Modal Catat Pembayaran Langsung */}
      <Modal
        open={directOpen}
        onClose={() => setDirectOpen(false)}
        title="Catat Pembayaran Langsung"
        description="Untuk pembayaran tunai / QRIS langsung di meja administrasi dojo."
      >
        <form onSubmit={handleDirectSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Pilih Tagihan Belum Lunas
            </label>
            <select
              name="invoice_id"
              required
              value={selectedInvoiceId}
              onChange={(e) => setSelectedInvoiceId(e.target.value)}
              className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              <option value="">-- Pilih Tagihan --</option>
              {unpaidInvoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoice_number} — {inv.members?.full_name} ({formatRupiah(Number(inv.amount))})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Metode Pembayaran
              </label>
              <select
                name="payment_method"
                defaultValue="cash"
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                <option value="cash">Tunai (Cash)</option>
                <option value="qris">QRIS Dojo</option>
                <option value="bank_transfer">Transfer Bank</option>
              </select>
            </div>
            <Input
              name="amount"
              type="number"
              label="Nominal Diterima (Rp)"
              key={selectedInvoice?.id ?? "empty"}
              defaultValue={selectedInvoice ? Number(selectedInvoice.amount) : ""}
              required
            />
          </div>

          <Input
            name="verification_notes"
            label="Catatan Bendahara"
            placeholder="Contoh: Diterima tunai di dojo oleh admin"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setDirectOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={submitting}>
              Simpan & Tandai Lunas
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function ReviewPaymentModal({
  payment,
  submitting,
  onClose,
  onOpenProof,
  onSubmit,
}: {
  payment: Payment | null;
  submitting: boolean;
  onClose: () => void;
  onOpenProof: (path: string) => void;
  onSubmit: (decision: "verified" | "rejected", notes: string) => void;
}) {
  const [notes, setNotes] = React.useState("");

  return (
    <Modal
      open={Boolean(payment)}
      onClose={onClose}
      title="Verifikasi Bukti Pembayaran"
      description={payment?.invoices?.invoice_number}
    >
      {payment ? (
        <div className="space-y-4 text-sm">
          <div className="space-y-1.5 rounded-xl bg-gray-50 p-4 text-xs">
            <p>
              <span className="text-gray-500">Anggota:</span>{" "}
              <strong className="text-dojo-navy-950">{payment.members?.full_name}</strong>
            </p>
            <p>
              <span className="text-gray-500">Nominal:</span>{" "}
              <strong className="text-dojo-red-600">{formatRupiah(Number(payment.amount))}</strong>
            </p>
            <p>
              <span className="text-gray-500">Catatan Anggota:</span>{" "}
              <span>{payment.paid_by_notes || "-"}</span>
            </p>
          </div>

          {payment.proof_url ? (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => onOpenProof(payment.proof_url!)}
            >
              <ExternalLink className="h-4 w-4" />
              Buka File Bukti Transfer (Private Signed URL)
            </Button>
          ) : null}

          <Input
            label="Catatan Verifikasi / Alasan Penolakan"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Wajib diisi jika menolak pembayaran"
          />

          <div className="flex justify-end gap-2 border-t border-dojo-border pt-4">
            <Button
              type="button"
              variant="danger"
              loading={submitting}
              onClick={() => onSubmit("rejected", notes)}
            >
              <XCircle className="h-4 w-4" />
              Tolak
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={submitting}
              onClick={() => onSubmit("verified", notes)}
            >
              <CheckCircle2 className="h-4 w-4" />
              Setujui & Lunas
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
