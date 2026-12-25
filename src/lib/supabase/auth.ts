import { redirect } from 'next/navigation';
import { createSupabaseServerClient, isSupabaseConfigured } from './server';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'editor';
}

export async function getAdminUser(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, is_active')
    .eq('id', user.id)
    .single();

  if (!profile || !profile.is_active) return null;
  if (profile.role !== 'admin' && profile.role !== 'editor') return null;

  return {
    id: profile.id as string,
    email: profile.email as string,
    fullName: (profile.full_name as string) || '',
    role: profile.role as 'admin' | 'editor',
  };
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) {
    redirect('/admin/login');
  }
  return admin;
}

export async function requireSuperAdmin(): Promise<AdminUser> {
  const admin = await requireAdmin();
  if (admin.role !== 'admin') {
    throw new Error('Forbidden: Admin role required.');
  }
  return admin;
}
