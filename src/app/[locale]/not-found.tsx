import { useTranslations } from 'next-intl';
import { Container, Section } from '@/components/ui/Section';
import { Heading, Text } from '@/components/ui/Typography';
import { LinkButton } from '@/components/ui/Button';

export default function LocaleNotFound() {
  const t = useTranslations('States');

  return (
    <Section surface="ivory" className="py-20 md:py-28">
      <Container narrow>
        <div className="space-y-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-purple">
            404
          </p>
          <Heading as="h1" className="text-navy">
            {t('notFoundTitle')}
          </Heading>
          <Text variant="lead" className="mx-auto max-w-md">
            {t('notFoundBody')}
          </Text>
          <div className="pt-2">
            <LinkButton href="/" variant="primary">
              {t('backHome')}
            </LinkButton>
          </div>
        </div>
      </Container>
    </Section>
  );
}
