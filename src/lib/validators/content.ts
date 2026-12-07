import { z } from "zod";

export const newsSchema = z.object({
  title: z.string().trim().min(5, "Judul berita minimal 5 karakter.").max(180),
  category_id: z.string().uuid("Pilih kategori berita.").optional().or(z.literal("")),
  excerpt: z.string().trim().max(320).optional().or(z.literal("")),
  content: z.string().trim().min(20, "Isi berita minimal 20 karakter."),
  status: z.enum(["draft", "published"]),
  is_featured: z.boolean().default(false),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(4, "Judul pengumuman minimal 4 karakter.").max(160),
  content: z.string().trim().min(10, "Isi pengumuman minimal 10 karakter.").max(1500),
  priority: z.enum(["normal", "important", "urgent"]),
  is_active: z.boolean().default(true),
  expires_at: z.string().optional().or(z.literal("")),
});

export const dojoClassSchema = z.object({
  name: z.string().trim().min(3, "Nama kelas minimal 3 karakter.").max(120),
  martial_art_id: z.string().uuid("Pilih jenis bela diri."),
  instructor_name: z.string().trim().min(3, "Nama pelatih minimal 3 karakter.").max(120),
  location: z.string().trim().min(2, "Lokasi latihan wajib diisi.").max(140),
  capacity: z.coerce.number().int().min(1, "Kapasitas minimal 1 siswa.").max(500),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  status: z.enum(["active", "inactive", "full"]),
});

export const scheduleSchema = z
  .object({
    class_id: z.string().uuid("Pilih kelas latihan."),
    day_of_week: z.coerce.number().int().min(0).max(6),
    start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Format jam mulai tidak valid."),
    end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Format jam selesai tidak valid."),
    location_override: z.string().trim().max(140).optional().or(z.literal("")),
    is_active: z.boolean().default(true),
  })
  .refine((d) => d.end_time > d.start_time, {
    message: "Jam selesai harus lebih akhir daripada jam mulai.",
    path: ["end_time"],
  });

export const createStaffSchema = z.object({
  full_name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter.").max(120),
  email: z.string().trim().email("Format email tidak valid."),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  role_name: z.enum(["super_admin", "admin"]),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .regex(/[A-Z]/, "Password wajib mengandung huruf besar.")
    .regex(/[0-9]/, "Password wajib mengandung angka."),
});

export const martialArtSchema = z.object({
  name: z.string().trim().min(2, "Nama cabang minimal 2 karakter.").max(80),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  image_path: z.string().trim().min(1).default("/img/martial-arts.jpg"),
});

export const updateProfileSchema = z.object({
  full_name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter.").max(120),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  emergency_contact: z.string().trim().max(120).optional().or(z.literal("")),
});

export const changePasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .regex(/[A-Z]/, "Wajib mengandung minimal 1 huruf besar.")
      .regex(/[0-9]/, "Wajib mengandung minimal 1 angka."),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirm_password"],
  });
