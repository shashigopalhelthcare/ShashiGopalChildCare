import { getLocale, getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/ui/Section';
import { Heading } from '@/components/ui/Typography';
import { EditorialGallery, type GalleryPhoto } from '@/components/ui/Gallery';
import { getPublishedGallery } from '@/lib/queries/public';

export default async function GalleryPage() {
  const locale = await getLocale();
  const isHi = locale === 'hi';
  const nav = await getTranslations('Nav');
  const rows = await getPublishedGallery();

  const items: GalleryPhoto[] = rows
    .filter((r) => r.initiative !== 'doctor_professional')
    .map((r) => ({
      id: r.id,
      albumId: r.album_id,
      src: r.image_url,
      width: r.width,
      height: r.height,
      hasAlpha: r.has_alpha,
      alt: (isHi && r.alt_hi) || r.alt_en,
      caption: (isHi && r.caption_hi) || r.caption_en || undefined,
      campaignHeading:
        (isHi && r.campaign_heading_hi) || r.campaign_heading_en || undefined,
      initiative: r.initiative,
      programId: r.program_id,
      programTitle:
        (isHi && r.program_title_hi) || r.program_title_en || undefined,
      programDate: r.program_date || undefined,
      programLocation:
        (isHi && r.program_location_hi) || r.program_location_en || undefined,
      mediaRole: r.media_role,
    }));

  return (
    <Section surface="ivory" className="py-10 md:py-14">
      <Container>
        <div className="mb-8">
          <Heading as="h1" className="text-navy">
            {nav('gallery')}
          </Heading>
        </div>

        <EditorialGallery items={items} isHi={isHi} />
      </Container>
    </Section>
  );
}
