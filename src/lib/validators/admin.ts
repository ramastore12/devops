import { z } from "zod";

export const memberSchema = z.object({
  full_name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter.").max(120),
  gender: z.enum(["L", "P"], { message: "Pilih jenis kelamin yang valid." }),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  date_of_birth: z.string().optional().or(z.literal("")),
  join_date: z.string().min(1, "Tanggal bergabung wajib diisi."),
  martial_art_id: z.string().uuid("Pilih cabang bela diri.").optional().or(z.literal("")),
  belt_level: z.string().trim().min(2, "Tingkat sabuk wajib diisi.").max(60),
  status: z.enum(["active", "inactive", "suspended"]),
  emergency_contact: z.string().trim().max(120).optional().or(z.literal("")),
});

export const manualAttendanceSchema = z.object({
  member_id: z.string().uuid("Pilih anggota terlebih dahulu."),
  class_schedule_id: z.string().uuid("Pilih sesi kelas terlebih dahulu."),
  attendance_date: z.string().min(10, "Tanggal absensi tidak valid."),
  status: z.enum(["hadir", "izin", "sakit", "alpa"]),
  notes: z.string().trim().min(3, "Alasan / catatan absensi manual wajib diisi.").max(300),
});

export const correctAttendanceSchema = z.object({
  attendance_id: z.string().uuid("ID absensi tidak valid."),
  status: z.enum(["hadir", "izin", "sakit", "alpa"]),
  correction_reason: z
    .string()
    .trim()
    .min(5, "Alasan koreksi wajib diisi minimal 5 karakter.")
    .max(300),
});

export const membershipFeeSchema = z.object({
  name: z.string().trim().min(3, "Nama tarif minimal 3 karakter.").max(100),
  martial_art_id: z.string().uuid().optional().or(z.literal("")),
  amount: z.coerce.number().min(0, "Nominal iuran tidak boleh negatif."),
  due_day: z.coerce.number().int().min(1).max(28, "Tanggal jatuh tempo antara 1-28."),
  description: z.string().trim().max(250).optional().or(z.literal("")),
  is_active: z.boolean().default(true),
});

export const generateInvoicesSchema = z.object({
  billing_month: z.coerce.number().int().min(1).max(12),
  billing_year: z.coerce.number().int().min(2024).max(2100),
  membership_fee_id: z.string().uuid().optional().or(z.literal("")),
  default_amount: z.coerce.number().min(1000, "Nominal iuran minimal Rp 1.000."),
  due_day: z.coerce.number().int().min(1).max(28),
});

export const verifyPaymentSchema = z.object({
  payment_id: z.string().uuid("ID pembayaran tidak valid."),
  decision: z.enum(["verified", "rejected"]),
  verification_notes: z.string().trim().max(300).optional().or(z.literal("")),
});

export const directPaymentSchema = z.object({
  invoice_id: z.string().uuid("Pilih tagihan yang akan dibayar."),
  payment_method: z.enum(["cash", "bank_transfer", "qris"]),
  amount: z.coerce.number().min(1, "Nominal pembayaran harus lebih dari 0."),
  verification_notes: z.string().trim().max(300).optional().or(z.literal("")),
});
