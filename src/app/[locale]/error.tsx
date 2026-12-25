'use client';

import { useTranslations } from 'next-intl';
import { Container, Section } from '@/components/ui/Section';
import { Heading, Text } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';

export default function LocaleError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('States');

  return (
    <Section surface="ivory" className="py-20 md:py-28">
      <Container narrow>
        <div className="space-y-5 text-center">
          <Heading as="h1" className="text-navy">
            {t('errorTitle')}
          </Heading>
          <Text variant="lead" className="mx-auto max-w-md">
            {t('errorBody')}
          </Text>
          <div className="pt-2">
            <Button type="button" onClick={reset} variant="primary">
              {t('retry')}
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}
