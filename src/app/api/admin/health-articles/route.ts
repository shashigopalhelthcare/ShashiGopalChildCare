import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { getAdminUser } from '@/lib/supabase/auth';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/validators/cms';
import { logAdminAction } from '@/lib/audit';

const articleInputSchema = z.object({
  id: z.string().uuid().optional(),
  category: z.string().trim().min(2).max(60),
  titleEn: z.string().trim().min(2).max(200),
  titleHi: z.string().trim().max(200).optional().default(''),
  excerptEn: z.string().trim().max(400).optional().default(''),
  excerptHi: z.string().trim().max(400).optional().default(''),
  bodyEn: z.string().trim().min(10).max(15000),
  bodyHi: z.string().trim().max(15000).optional().default(''),
  status: z.enum(['draft', 'published']).default('published'),
});

function makeSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'article'}-${suffix}`;
}

function revalidateArticles() {
  revalidateTag('articles');
  revalidatePath('/health-articles');
  revalidatePath('/hi/health-articles');
  revalidatePath('/admin/health-articles');
  revalidatePath('/admin');
}

export async function POST(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = articleInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please complete required English title, category, and body fields.' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const supabase = await createSupabaseServerClient();

  const payload: Record<string, unknown> = {
    category: sanitizePlainText(d.category),
    title_en: sanitizePlainText(d.titleEn),
    title_hi: sanitizePlainText(d.titleHi),
    excerpt_en: sanitizePlainText(d.excerptEn),
    excerpt_hi: sanitizePlainText(d.excerptHi),
    body_en: sanitizePlainText(d.bodyEn),
    body_hi: sanitizePlainText(d.bodyHi),
    status: d.status,
    published_at: d.status === 'published' ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  let savedId = d.id;
  if (d.id) {
    const { error } = await supabase
      .from('articles')
      .update(payload)
      .eq('id', d.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } else {
    payload.slug = makeSlug(d.titleEn);
    const { data: inserted, error } = await supabase
      .from('articles')
      .insert(payload)
      .select('id')
      .single();
    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message ?? 'Could not save article.' },
        { status: 500 }
      );
    }
    savedId = inserted.id as string;
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: d.status === 'published' ? 'publish' : 'update',
    entityType: 'articles',
    entityId: savedId,
    summary: `${d.id ? 'Updated' : 'Created'} health article: ${d.titleEn}`,
  });

  revalidateArticles();
  return NextResponse.json({ ok: true, id: savedId }, { status: d.id ? 200 : 201 });
}

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['draft', 'published']),
});

export async function PATCH(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { id, status } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('articles')
    .update({
      status,
      published_at: status === 'published' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: status === 'published' ? 'publish' : 'update',
    entityType: 'articles',
    entityId: id,
    summary: `${status === 'published' ? 'Published' : 'Unpublished'} health article ${id}`,
  });

  revalidateArticles();
  return NextResponse.json({ ok: true }, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const id = sanitizePlainText(searchParams.get('id') ?? '');
  if (!id) {
    return NextResponse.json({ error: 'Missing article id' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('articles').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'delete',
    entityType: 'articles',
    entityId: id,
    summary: `Deleted health article ${id}`,
  });

  revalidateArticles();
  return NextResponse.json({ ok: true }, { status: 200 });
}
