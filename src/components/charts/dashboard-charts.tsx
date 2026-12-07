"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "@/lib/utils";

export interface AttendancePoint {
  label: string;
  hadir: number;
  izinSakit: number;
}

export interface RevenuePoint {
  label: string;
  pemasukan: number;
}

export function AttendanceTrendChart({ data }: { data: AttendancePoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="dojoNavyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0B132B" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#0B132B" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="dojoRedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C81E1E" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#C81E1E" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#6B7280" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "#6B7280" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #E5E7EB",
              boxShadow: "0 8px 24px -4px rgba(11,19,43,0.12)",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="hadir"
            name="Hadir"
            stroke="#0B132B"
            strokeWidth={2.5}
            fill="url(#dojoNavyFill)"
          />
          <Area
            type="monotone"
            dataKey="izinSakit"
            name="Izin / Sakit"
            stroke="#C81E1E"
            strokeWidth={2}
            fill="url(#dojoRedFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RevenueBarChart({ data }: { data: RevenuePoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#6B7280" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#6B7280" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) =>
              v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}jt` : `${Math.round(v / 1000)}rb`
            }
          />
          <Tooltip
            formatter={(value: unknown) => [formatRupiah(Number(value ?? 0)), "Pemasukan"]}
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #E5E7EB",
              boxShadow: "0 8px 24px -4px rgba(11,19,43,0.12)",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="pemasukan" fill="#C81E1E" radius={[8, 8, 0, 0]} maxBarSize={38} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
