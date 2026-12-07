
INSERT INTO public.roles (name, display_name, description) VALUES
  ('super_admin', 'Super Admin', 'Akses penuh seluruh sistem, pengelolaan admin, pelatih, dan pengaturan global.'),
  ('admin', 'Admin / Pengurus', 'Mengelola anggota, absensi, tagihan iuran, verifikasi pembayaran, jadwal, dan berita.'),
  ('member', 'Anggota / Siswa', 'Melihat profil, absensi mandiri, riwayat kehadiran, tagihan iuran, jadwal, dan berita.')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.martial_arts (name, slug, description, image_path) VALUES
  ('Karate Shotokan', 'karate-shotokan', 'Latihan Kihon, Kata, dan Kumite untuk disiplin, kekuatan, dan ketepatan teknik.', '/img/karate.jpg'),
  ('Taekwondo WT', 'taekwondo-wt', 'Fokus pada kecepatan tendangan, kelincahan, Poomsae, dan Kyorugi kompetitif.', '/img/taekwondo.jpg'),
  ('Pencak Silat', 'pencak-silat', 'Seni bela diri tradisional Nusantara mencakup jurus tanding, seni tunggal, dan bela diri praktis.', '/img/martial-arts.jpg')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.membership_fees (martial_art_id, name, amount, due_day, description)
SELECT id, 'Iuran Bulanan ' || name, 175000, 10, 'Iuran rutin bulanan keanggotaan kelas ' || name
FROM public.martial_arts
ON CONFLICT DO NOTHING;

DO $$
DECLARE
  v_karate_id UUID;
  v_tkd_id UUID;
  v_silat_id UUID;
  v_class_karate UUID;
  v_class_tkd UUID;
  v_class_silat UUID;
BEGIN
  SELECT id INTO v_karate_id FROM public.martial_arts WHERE slug = 'karate-shotokan';
  SELECT id INTO v_tkd_id FROM public.martial_arts WHERE slug = 'taekwondo-wt';
  SELECT id INTO v_silat_id FROM public.martial_arts WHERE slug = 'pencak-silat';

  INSERT INTO public.classes (martial_art_id, instructor_name, name, description, location, capacity)
  VALUES (v_karate_id, 'Sensei Hendra Wijaya (DAN IV)', 'Karate Reguler & Prestasi', 'Pembinaan teknik dasar hingga persiapan kejuaraan regional.', 'Dojo Utama - Matras A', 30)
  RETURNING id INTO v_class_karate;

  INSERT INTO public.classes (martial_art_id, instructor_name, name, description, location, capacity)
  VALUES (v_tkd_id, 'Sabumnim Raka Pratama (DAN III)', 'Taekwondo Kyorugi & Poomsae', 'Latihan tendangan dinamis, sparring terukur, dan fisik atlet.', 'Dojo Utama - Matras B', 28)
  RETURNING id INTO v_class_tkd;

  INSERT INTO public.classes (martial_art_id, instructor_name, name, description, location, capacity)
  VALUES (v_silat_id, 'Pelatih Dimas Santoso', 'Pencak Silat Prestasi', 'Penguasaan kuda-kuda, bantingan, dan jurus baku IPSI.', 'Aula Timur Lt. 2', 25)
  RETURNING id INTO v_class_silat;

  INSERT INTO public.class_schedules (class_id, day_of_week, start_time, end_time) VALUES
    (v_class_karate, 1, '16:00', '18:00'),
    (v_class_karate, 3, '16:00', '18:00'),
    (v_class_karate, 6, '08:00', '10:30'),
    (v_class_tkd, 2, '16:30', '18:30'),
    (v_class_tkd, 4, '16:30', '18:30'),
    (v_class_tkd, 6, '13:00', '15:00'),
    (v_class_silat, 3, '19:00', '21:00'),
    (v_class_silat, 5, '19:00', '21:00');
END $$;

INSERT INTO public.news_categories (name, slug) VALUES
  ('Kejuaraan', 'kejuaraan'),
  ('Ujian Kenaikan Tingkat', 'ujian-kenaikan-tingkat'),
  ('Pengumuman Dojo', 'pengumuman-dojo'),
  ('Tips Latihan', 'tips-latihan')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.news (category_id, title, slug, excerpt, content, thumbnail_url, status, is_featured, published_at)
SELECT
  c.id,
  'Pendaftaran Ujian Kenaikan Tingkat (UKT) Semester Genap Dibuka',
  'pendaftaran-ukt-semester-genap-dibuka',
  'Seluruh siswa aktif dengan tingkat kehadiran minimal 75% dapat mendaftar Ujian Kenaikan Tingkat bulan depan.',
  '<p>Smart Dojo secara resmi membuka pendaftaran <strong>Ujian Kenaikan Tingkat (UKT)</strong> untuk seluruh cabang Karate, Taekwondo, dan Pencak Silat.</p><h3>Syarat Peserta</h3><ul><li>Status keanggotaan aktif dan bebas tunggakan iuran bulanan.</li><li>Minimal persentase kehadiran 75% dalam 3 bulan terakhir.</li><li>Rekomendasi langsung dari pelatih kelas masing-masing.</li></ul><p>Silakan cek status kehadiran dan tagihan Anda melalui portal anggota.</p>',
  '/img/dojo-training.jpg',
  'published',
  TRUE,
  NOW()
FROM public.news_categories c
WHERE c.slug = 'ujian-kenaikan-tingkat'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.announcements (title, content, priority, is_active)
VALUES (
  'Jadwal Latihan Gabungan Akhir Bulan',
  'Latihan gabungan seluruh cabang bela diri akan dilaksanakan hari Sabtu pukul 07.30 WIB di Dojo Utama. Wajib membawa seragam lengkap dan botol minum pribadi.',
  'important',
  TRUE
);
