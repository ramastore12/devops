import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(6, "Password minimal 6 karakter."),
});

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter.").max(120),
    email: z.string().trim().email("Format email tidak valid."),
    phone: z
      .string()
      .trim()
      .min(9, "Nomor telepon minimal 9 digit.")
      .max(20, "Nomor telepon maksimal 20 karakter."),
    gender: z.enum(["L", "P"], { message: "Pilih jenis kelamin yang valid." }),
    password: z
      .string()
      .min(8, "Password minimal 8 karakter.")
      .regex(/[A-Z]/, "Password harus mengandung minimal 1 huruf besar.")
      .regex(/[0-9]/, "Password harus mengandung minimal 1 angka."),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirm_password"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email yang valid."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .regex(/[A-Z]/, "Password harus mengandung minimal 1 huruf besar.")
      .regex(/[0-9]/, "Password harus mengandung minimal 1 angka."),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirm_password"],
  });
