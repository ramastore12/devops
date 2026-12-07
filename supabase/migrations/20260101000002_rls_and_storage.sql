
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT r.name
  FROM public.profiles p
  JOIN public.roles r ON r.id = p.role_id
  WHERE p.id = auth.uid() AND p.is_active = TRUE
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(public.get_my_role() = 'super_admin', FALSE);
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_admin_or_super()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(public.get_my_role() IN ('super_admin', 'admin'), FALSE);
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_my_member_id()
RETURNS UUID AS $$
  SELECT id FROM public.members WHERE profile_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_super_admin() THEN
    IF NEW.role_id IS DISTINCT FROM OLD.role_id THEN
      RAISE EXCEPTION 'Forbidden: hanya Super Admin yang dapat mengubah role pengguna.';
    END IF;
    IF NEW.is_active IS DISTINCT FROM OLD.is_active AND NOT public.is_admin_or_super() THEN
      RAISE EXCEPTION 'Forbidden: Anda tidak memiliki izin mengubah status akun.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.martial_arts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "roles_read_authenticated" ON public.roles
  FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "roles_manage_super_admin" ON public.roles
  FOR ALL TO authenticated USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "profiles_read_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin_or_super());
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_manage_super_admin" ON public.profiles
  FOR ALL TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "martial_arts_read_public" ON public.martial_arts
  FOR SELECT TO anon, authenticated USING (is_active = TRUE OR public.is_admin_or_super());
CREATE POLICY "martial_arts_manage_admin" ON public.martial_arts
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "members_read_own_or_admin" ON public.members
  FOR SELECT TO authenticated
  USING (profile_id = auth.uid() OR public.is_admin_or_super());
CREATE POLICY "members_update_own_limited" ON public.members
  FOR UPDATE TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());
CREATE POLICY "members_manage_admin" ON public.members
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "classes_read_public" ON public.classes
  FOR SELECT TO anon, authenticated USING (status = 'active' OR public.is_admin_or_super());
CREATE POLICY "classes_manage_admin" ON public.classes
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "schedules_read_public" ON public.class_schedules
  FOR SELECT TO anon, authenticated USING (is_active = TRUE OR public.is_admin_or_super());
CREATE POLICY "schedules_manage_admin" ON public.class_schedules
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "class_members_read_own_or_admin" ON public.class_members
  FOR SELECT TO authenticated
  USING (member_id = public.get_my_member_id() OR public.is_admin_or_super());
CREATE POLICY "class_members_manage_admin" ON public.class_members
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "attendance_read_own_or_admin" ON public.attendance
  FOR SELECT TO authenticated
  USING (member_id = public.get_my_member_id() OR public.is_admin_or_super());

CREATE POLICY "attendance_member_self_checkin" ON public.attendance
  FOR INSERT TO authenticated
  WITH CHECK (
    member_id = public.get_my_member_id()
    AND is_manual = FALSE
    AND status = 'hadir'
    AND attendance_date = CURRENT_DATE
    AND recorded_by = auth.uid()
  );

CREATE POLICY "attendance_member_self_checkout" ON public.attendance
  FOR UPDATE TO authenticated
  USING (
    member_id = public.get_my_member_id()
    AND attendance_date = CURRENT_DATE
    AND is_manual = FALSE
  )
  WITH CHECK (
    member_id = public.get_my_member_id()
    AND status = 'hadir'
    AND is_manual = FALSE
  );

CREATE POLICY "attendance_manage_admin" ON public.attendance
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "fees_read_authenticated" ON public.membership_fees
  FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_admin_or_super());
CREATE POLICY "fees_manage_admin" ON public.membership_fees
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "invoices_read_own_or_admin" ON public.invoices
  FOR SELECT TO authenticated
  USING (member_id = public.get_my_member_id() OR public.is_admin_or_super());
CREATE POLICY "invoices_manage_admin" ON public.invoices
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "payments_read_own_or_admin" ON public.payments
  FOR SELECT TO authenticated
  USING (member_id = public.get_my_member_id() OR public.is_admin_or_super());

CREATE POLICY "payments_member_submit_pending" ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (
    member_id = public.get_my_member_id()
    AND status = 'pending'
    AND verified_by IS NULL
    AND verified_at IS NULL
  );

CREATE POLICY "payments_manage_admin" ON public.payments
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "news_categories_read_public" ON public.news_categories
  FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "news_categories_manage_admin" ON public.news_categories
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "news_read_published_or_admin" ON public.news
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin_or_super());
CREATE POLICY "news_manage_admin" ON public.news
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "announcements_read_active" ON public.announcements
  FOR SELECT TO authenticated
  USING (
    (is_active = TRUE AND (expires_at IS NULL OR expires_at > NOW()))
    OR public.is_admin_or_super()
  );
CREATE POLICY "announcements_manage_admin" ON public.announcements
  FOR ALL TO authenticated
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());

CREATE POLICY "activity_logs_read_admin" ON public.activity_logs
  FOR SELECT TO authenticated USING (public.is_admin_or_super());
CREATE POLICY "activity_logs_insert_own" ON public.activity_logs
  FOR INSERT TO authenticated
  WITH CHECK (actor_id = auth.uid() OR public.is_admin_or_super());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', TRUE, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('news-media', 'news-media', TRUE, 4194304, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('payment-proofs', 'payment-proofs', FALSE, 4194304, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "avatars_public_read" ON storage.objects
  FOR SELECT TO public USING (bucket_id = 'avatars');
CREATE POLICY "avatars_user_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin_or_super())
  );
CREATE POLICY "avatars_user_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin_or_super())
  );

CREATE POLICY "news_media_public_read" ON storage.objects
  FOR SELECT TO public USING (bucket_id = 'news-media');
CREATE POLICY "news_media_admin_write" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'news-media' AND public.is_admin_or_super())
  WITH CHECK (bucket_id = 'news-media' AND public.is_admin_or_super());

CREATE POLICY "payment_proofs_read_own_or_admin" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin_or_super())
  );
CREATE POLICY "payment_proofs_upload_own_or_admin" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin_or_super())
  );
