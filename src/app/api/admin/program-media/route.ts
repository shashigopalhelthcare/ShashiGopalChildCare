import { NextRequest, NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/supabase/auth';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/validators/cms';
import { logAdminAction } from '@/lib/audit';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase storage is not configured.' },
      { status: 503 }
    );
  }

  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file');
  const initiative = sanitizePlainText(
    String(formData.get('initiative') ?? 'blood-donation')
  ).replace(/[^a-z0-9-]/gi, '');

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: 'Only JPEG, PNG, WebP, and AVIF images are allowed.' },
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'Image must be 5 MB or smaller.' },
      { status: 400 }
    );
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'webp';
  const filePath = `programs/${initiative || 'general'}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const supabase = await createSupabaseServerClient();
  const { error: uploadError } = await supabase.storage
    .from('media')
    .upload(filePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicUrlData } = supabase.storage
    .from('media')
    .getPublicUrl(filePath);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'upload',
    entityType: 'foundation_program_media',
    summary: `Uploaded program photo for ${initiative}: ${filePath}`,
  });

  return NextResponse.json({ url: publicUrlData.publicUrl }, { status: 201 });
}
