import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function logAdminAction(params: {
  actorId: string;
  actorEmail: string;
  action: 'create' | 'update' | 'delete' | 'publish' | 'upload' | 'role_change';
  entityType: string;
  entityId?: string;
  summary: string;
}) {
  const supabase = await createSupabaseServerClient();
  await supabase.from('audit_logs').insert({
    actor_id: params.actorId,
    actor_email: params.actorEmail,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? '',
    summary: params.summary.slice(0, 300),
  });
}
