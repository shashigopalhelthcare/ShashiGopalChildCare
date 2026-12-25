-- 002_rls_policies.sql
-- Strict Row Level Security across all tables

CREATE OR REPLACE FUNCTION public.is_admin_or_editor()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role IN ('admin', 'editor')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role = 'admin'
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read own profile; super admins manage all
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Super admins manage profiles" ON public.profiles
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- Site settings: public read, admin/editor write
CREATE POLICY "Public read site_settings" ON public.site_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins manage site_settings" ON public.site_settings
  FOR ALL USING (public.is_admin_or_editor()) WITH CHECK (public.is_admin_or_editor());

-- Published-only public read + admin/editor full access for CMS tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'doctor_qualifications',
    'research_publications',
    'academic_activities',
    'facilities_services',
    'achievements',
    'articles',
    'announcements',
    'events_campaigns',
    'gallery_items'
  ]
  LOOP
    EXECUTE format('CREATE POLICY "Public read published %I" ON public.%I FOR SELECT USING (status = ''published'' OR public.is_admin_or_editor());', tbl, tbl);
    EXECUTE format('CREATE POLICY "Admins manage %I" ON public.%I FOR ALL USING (public.is_admin_or_editor()) WITH CHECK (public.is_admin_or_editor());', tbl, tbl);
  END LOOP;
END $$;

-- Impact Metrics: public read ONLY when published AND is_verified = TRUE
CREATE POLICY "Public read verified impact_metrics" ON public.impact_metrics
  FOR SELECT USING ((status = 'published' AND is_verified = TRUE) OR public.is_admin_or_editor());

CREATE POLICY "Admins manage impact_metrics" ON public.impact_metrics
  FOR ALL USING (public.is_admin_or_editor()) WITH CHECK (public.is_admin_or_editor());

-- Inquiries: public INSERT only; admin/editor SELECT & UPDATE
CREATE POLICY "Public submit inquiries" ON public.inquiries
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins read inquiries" ON public.inquiries
  FOR SELECT USING (public.is_admin_or_editor());

CREATE POLICY "Admins update inquiries" ON public.inquiries
  FOR UPDATE USING (public.is_admin_or_editor()) WITH CHECK (public.is_admin_or_editor());

-- Audit logs: admin/editor insert & super admin read
CREATE POLICY "Admins insert audit_logs" ON public.audit_logs
  FOR INSERT WITH CHECK (public.is_admin_or_editor());

CREATE POLICY "Admins read audit_logs" ON public.audit_logs
  FOR SELECT USING (public.is_admin_or_editor());
