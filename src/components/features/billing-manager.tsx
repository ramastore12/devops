"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Receipt,
  RefreshCw,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import {
  cancelInvoiceAction,
  createFeeAction,
  deleteFeeAction,
  generateMonthlyInvoicesAction,
  markOverdueInvoicesAction,
} from "@/app/dashboard/iuran/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { MONTH_NAMES_ID, formatRupiah } from "@/lib/utils";
import type { Invoice, InvoiceStatus, MartialArt, MembershipFee } from "@/types/database";

interface BillingManagerProps {
  invoices: Invoice[];
  fees: MembershipFee[];
  martialArts: MartialArt[];
  summary: {
    totalRevenue: number;
    totalBilled: number;
    paidCount: number;
    pendingCount: number;
  };
  selectedMonth: number;
  selectedYear: number;
  selectedStatus: string;
}

const INVOICE_BADGE: Record<InvoiceStatus, { label: string; variant: "success" | "warning" | "red" | "muted" }> = {
  paid: { label: "Lunas", variant: "success" },
  unpaid: { label: "Belum Dibayar", variant: "warning" },
  overdue: { label: "Terlambat", variant: "red" },
  cancelled: { label: "Dibatalkan", variant: "muted" },
};

export function BillingManager({
  invoices,
  fees,
  martialArts,
  summary,
  selectedMonth,
  selectedYear,
  selectedStatus,
}: BillingManagerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tab, setTab] = React.useState<"invoices" | "fees">("invoices");
  const [genOpen, setGenOpen] = React.useState(false);
  const [feeOpen, setFeeOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  function updateQuery(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    router.push(`/dashboard/iuran?${params.toString()}`);
  }

  async function handleGenerate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await generateMonthlyInvoicesAction(new FormData(e.currentTarget));
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setGenOpen(false);
      router.refresh();
    }
  }

  async function handleCreateFee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const res = await createFeeAction(new FormData(e.currentTarget));
    setSubmitting(false);

    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      setFeeOpen(false);
      router.refresh();
    }
  }

  async function handleSyncOverdue() {
    const res = await markOverdueInvoicesAction();
    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Keuangan Dojo
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Manajemen Iuran & Tagihan
          </h1>
          <p className="text-sm text-gray-500">
            Terbitkan tagihan bulanan otomatis dan atur tarif per cabang bela diri.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleSyncOverdue}>
            <RefreshCw className="h-4 w-4" />
            Cek Jatuh Tempo
          </Button>
          <Button variant="accent" size="sm" onClick={() => setGenOpen(true)}>
            <Plus className="h-4 w-4" />
            Terbitkan Tagihan Bulanan
          </Button>
        </div>
      </div>

      {/* Ringkasan Keuangan */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Total Pemasukan</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-700">
                {formatRupiah(summary.totalRevenue)}
              </p>
            </div>
            <Wallet className="h-6 w-6 text-emerald-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Total Tagihan Periode</p>
              <p className="mt-1 text-xl font-extrabold text-dojo-navy-950">
                {formatRupiah(summary.totalBilled)}
              </p>
            </div>
            <Receipt className="h-6 w-6 text-dojo-navy-900" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Pembayaran Lunas</p>
              <p className="mt-1 text-xl font-extrabold text-dojo-navy-950">
                {summary.paidCount} Tagihan
              </p>
            </div>
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Menunggu / Tertunda</p>
              <p className="mt-1 text-xl font-extrabold text-dojo-red-600">
                {summary.pendingCount} Tagihan
              </p>
            </div>
            <Clock className="h-6 w-6 text-dojo-red-600" />
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-dojo-border pb-3">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={tab === "invoices" ? "primary" : "ghost"}
            onClick={() => setTab("invoices")}
          >
            Daftar Tagihan ({invoices.length})
          </Button>
          <Button
            size="sm"
            variant={tab === "fees" ? "primary" : "ghost"}
            onClick={() => setTab("fees")}
          >
            Pengaturan Tarif ({fees.length})
          </Button>
        </div>
        {tab === "fees" ? (
          <Button size="sm" variant="primary" onClick={() => setFeeOpen(true)}>
            <Plus className="h-4 w-4" />
            Tambah Tarif
          </Button>
        ) : null}
      </div>

      {tab === "invoices" ? (
        <>
          <Card className="flex flex-wrap gap-3 p-4">
            <select
              value={selectedMonth}
              onChange={(e) => updateQuery({ month: e.target.value })}
              className="h-10 rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              {MONTH_NAMES_ID.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => updateQuery({ year: e.target.value })}
              className="h-10 rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              {[selectedYear - 1, selectedYear, selectedYear + 1].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => updateQuery({ status: e.target.value })}
              className="h-10 rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              <option value="">Semua Status</option>
              <option value="unpaid">Belum Dibayar</option>
              <option value="overdue">Terlambat</option>
              <option value="paid">Lunas</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </Card>

          {invoices.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-6 w-6" />}
              title="Belum ada tagihan pada periode ini"
              description="Klik tombol Terbitkan Tagihan Bulanan untuk membuat tagihan otomatis bagi seluruh anggota aktif."
              action={
                <Button variant="accent" onClick={() => setGenOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Terbitkan Tagihan Sekarang
                </Button>
              }
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-dojo-border bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">No. Invoice</th>
                      <th className="px-5 py-3.5">Anggota</th>
                      <th className="px-5 py-3.5">Nominal</th>
                      <th className="px-5 py-3.5">Jatuh Tempo</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dojo-border/70">
                    {invoices.map((inv) => {
                      const st = INVOICE_BADGE[inv.status];
                      return (
                        <tr key={inv.id} className="hover:bg-gray-50/60">
                          <td className="px-5 py-3.5 font-mono text-xs font-bold text-dojo-navy-950">
                            {inv.invoice_number}
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-bold text-dojo-navy-950">
                              {inv.members?.full_name ?? "-"}
                            </p>
                            <p className="font-mono text-xs text-gray-500">
                              {inv.members?.member_code}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 font-bold text-dojo-navy-950">
                            {formatRupiah(Number(inv.amount))}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-gray-600">{inv.due_date}</td>
                          <td className="px-5 py-3.5">
                            <Badge variant={st.variant}>{st.label}</Badge>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {inv.status === "unpaid" || inv.status === "overdue" ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-dojo-red-600"
                                onClick={async () => {
                                  if (!window.confirm("Batalkan tagihan ini?")) return;
                                  const res = await cancelInvoiceAction(inv.id);
                                  if (res.error) toast.error(res.error);
                                  else {
                                    toast.success(res.success);
                                    router.refresh();
                                  }
                                }}
                              >
                                Batalkan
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
        </>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {fees.map((fee) => (
            <Card key={fee.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-dojo-navy-950">{fee.name}</h3>
                  <p className="mt-1 text-2xl font-extrabold text-dojo-red-600">
                    {formatRupiah(Number(fee.amount))}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Jatuh tempo setiap tanggal {fee.due_day}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-dojo-red-600"
                  onClick={async () => {
                    if (!window.confirm("Hapus tarif iuran ini?")) return;
                    const res = await deleteFeeAction(fee.id);
                    if (res.error) toast.error(res.error);
                    else {
                      toast.success(res.success);
                      router.refresh();
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {fee.description ? (
                <p className="mt-3 border-t border-dojo-border pt-3 text-xs text-gray-600">
                  {fee.description}
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      )}

      {/* Modal Generate Tagihan Bulanan */}
      <Modal
        open={genOpen}
        onClose={() => setGenOpen(false)}
        title="Terbitkan Tagihan Bulanan Otomatis"
        description="Tagihan dibuat hanya untuk anggota aktif yang belum memiliki invoice di periode ini."
      >
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Bulan Tagihan
              </label>
              <select
                name="billing_month"
                defaultValue={selectedMonth}
                className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
              >
                {MONTH_NAMES_ID.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <Input
              name="billing_year"
              type="number"
              label="Tahun"
              defaultValue={selectedYear}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Skema Tarif
            </label>
            <select
              name="membership_fee_id"
              defaultValue=""
              className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              <option value="">Otomatis sesuai cabang bela diri masing-masing</option>
              {fees.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({formatRupiah(Number(f.amount))})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="default_amount"
              type="number"
              label="Nominal Default (Rp)"
              defaultValue={175000}
              helperText="Dipakai jika anggota belum memilih cabang"
              required
            />
            <Input
              name="due_day"
              type="number"
              min={1}
              max={28}
              label="Tanggal Jatuh Tempo"
              defaultValue={10}
              required
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Constraint unik database mencegah tagihan ganda untuk anggota di bulan yang sama.
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setGenOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="accent" loading={submitting}>
              Terbitkan Tagihan
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah Tarif */}
      <Modal
        open={feeOpen}
        onClose={() => setFeeOpen(false)}
        title="Tambah Tarif Iuran Baru"
      >
        <form onSubmit={handleCreateFee} className="space-y-4">
          <Input name="name" label="Nama Paket Iuran" placeholder="Contoh: Iuran Kelas Prestasi" required />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Cabang Bela Diri (Opsional)
            </label>
            <select
              name="martial_art_id"
              defaultValue=""
              className="h-11 w-full rounded-xl border border-dojo-border bg-white px-3 text-sm"
            >
              <option value="">Umum / Semua Cabang</option>
              {martialArts.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input name="amount" type="number" label="Nominal (Rp)" defaultValue={175000} required />
            <Input name="due_day" type="number" min={1} max={28} label="Tanggal Jatuh Tempo" defaultValue={10} required />
          </div>
          <Input name="description" label="Keterangan" placeholder="Deskripsi singkat tarif iuran" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setFeeOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={submitting}>
              Simpan Tarif
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
