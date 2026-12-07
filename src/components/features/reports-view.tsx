"use client";

import { Download, FileSpreadsheet, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";

interface BranchStat {
  name: string;
  activeMembers: number;
  inactiveMembers: number;
}

interface FinanceRow {
  period: string;
  totalInvoices: number;
  paidAmount: number;
  unpaidAmount: number;
}

interface AuditRow {
  id: string;
  action: string;
  entity_type: string;
  actor_name: string;
  created_at: string;
}

interface ReportsViewProps {
  branchStats: BranchStat[];
  financeRows: FinanceRow[];
  auditLogs: AuditRow[];
  attendanceRate: number;
  totalVerifiedRevenue: number;
  totalOutstanding: number;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join(
    "\n"
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportsView({
  branchStats,
  financeRows,
  auditLogs,
  attendanceRate,
  totalVerifiedRevenue,
  totalOutstanding,
}: ReportsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-dojo-red-600">
            Analitik & Audit
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-dojo-navy-950">
            Laporan Keseluruhan Dojo
          </h1>
          <p className="text-sm text-gray-500">
            Rekapitulasi keanggotaan, kehadiran, arus kas iuran, dan jejak audit aktivitas.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() =>
            downloadCsv(
              `laporan-keuangan-smart-dojo-${new Date().toISOString().slice(0, 10)}.csv`,
              ["Periode", "Jumlah Tagihan", "Terbayar (Rp)", "Tertunggak (Rp)"],
              financeRows.map((r) => [r.period, r.totalInvoices, r.paidAmount, r.unpaidAmount])
            )
          }
        >
          <Download className="h-4 w-4" />
          Ekspor Keuangan CSV
        </Button>
      </div>

      {/* Ringkasan Eksekutif */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Total Pemasukan Terverifikasi
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatRupiah(totalVerifiedRevenue)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-gray-500">Total Piutang Tagihan</p>
          <p className="mt-2 text-2xl font-extrabold text-dojo-red-600">
            {formatRupiah(totalOutstanding)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Rasio Kehadiran Global (30 Hari)
          </p>
          <p className="mt-2 text-2xl font-extrabold text-dojo-navy-950">{attendanceRate}%</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sebaran Anggota per Cabang */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-dojo-red-600" />
              Distribusi Anggota per Cabang
            </CardTitle>
            <CardDescription>Perbandingan siswa aktif dan nonaktif per disiplin.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-dojo-border text-xs uppercase text-gray-500">
                  <tr>
                    <th className="py-2.5">Cabang Bela Diri</th>
                    <th className="py-2.5 text-center">Aktif</th>
                    <th className="py-2.5 text-center">Nonaktif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dojo-border/60">
                  {branchStats.map((b) => (
                    <tr key={b.name}>
                      <td className="py-3 font-semibold text-dojo-navy-950">{b.name}</td>
                      <td className="py-3 text-center font-bold text-emerald-700">
                        {b.activeMembers}
                      </td>
                      <td className="py-3 text-center text-gray-500">{b.inactiveMembers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Rekap Keuangan per Periode */}
        <Card>
          <CardHeader>
            <CardTitle>Rekap Tagihan & Realisasi Bulanan</CardTitle>
            <CardDescription>Ringkasan tagihan lunas vs tertunggak per periode.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-dojo-border text-xs uppercase text-gray-500">
                  <tr>
                    <th className="py-2.5">Periode</th>
                    <th className="py-2.5 text-right">Lunas</th>
                    <th className="py-2.5 text-right">Belum Lunas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dojo-border/60">
                  {financeRows.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-xs text-gray-400">
                        Belum ada riwayat tagihan.
                      </td>
                    </tr>
                  ) : (
                    financeRows.map((row) => (
                      <tr key={row.period}>
                        <td className="py-3 font-semibold text-dojo-navy-950">
                          {row.period} ({row.totalInvoices} inv)
                        </td>
                        <td className="py-3 text-right font-bold text-emerald-700">
                          {formatRupiah(row.paidAmount)}
                        </td>
                        <td className="py-3 text-right font-semibold text-dojo-red-600">
                          {formatRupiah(row.unpaidAmount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Log Trail */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-dojo-navy-900" />
            Jejak Audit Aktivitas Sistem (30 Terakhir)
          </CardTitle>
          <CardDescription>
            Mencatat perubahan data anggota, koreksi absensi, verifikasi pembayaran, dan login.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-dojo-border uppercase text-gray-500">
                <tr>
                  <th className="py-2.5">Waktu</th>
                  <th className="py-2.5">Aktor</th>
                  <th className="py-2.5">Aksi</th>
                  <th className="py-2.5">Entitas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dojo-border/60">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 font-mono text-gray-500">{log.created_at}</td>
                    <td className="py-2.5 font-semibold text-dojo-navy-950">{log.actor_name}</td>
                    <td className="py-2.5">
                      <Badge variant="navy">{log.action}</Badge>
                    </td>
                    <td className="py-2.5 text-gray-600">{log.entity_type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
