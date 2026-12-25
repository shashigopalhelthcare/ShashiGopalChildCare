import { getLocale, getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/ui/Section';
import { Heading } from '@/components/ui/Typography';
import { getPublishedArticles } from '@/lib/queries/public';

export default async function HealthArticlesPage() {
  const locale = await getLocale();
  const isHi = locale === 'hi';
  const nav = await getTranslations('Nav');
  const articles = await getPublishedArticles();

  return (
    <Section surface="ivory" className="py-10 md:py-14">
      <Container>
        <div className="mb-8">
          <Heading as="h1" className="text-navy">
            {nav('articles')}
          </Heading>
        </div>

        {articles.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {articles.map((art) => (
              <article
                key={art.id}
                className="rounded-sm border border-border bg-paper p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-purple">
                  {art.category}
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
                  {(isHi && art.title_hi) || art.title_en}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {(isHi && art.excerpt_hi) || art.excerpt_en}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-sm border border-border bg-paper p-8 text-center text-sm text-ink-muted">
            {isHi ? 'कोई स्वास्थ्य लेख अभी प्रकाशित नहीं है।' : 'No health articles published yet.'}
          </div>
        )}
      </Container>
    </Section>
  );
}
