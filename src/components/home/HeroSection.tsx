'use client';

import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { Container, Section } from '@/components/ui/Section';
import { Eyebrow, Heading, Text } from '@/components/ui/Typography';
import { HeartbeatToLeaf } from './HeartbeatToLeaf';

interface HeroSectionProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  imagePlaceholder: string;
}

export function HeroSection({
  eyebrow,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  imagePlaceholder,
}: HeroSectionProps) {
  return (
    <Section theme="childcare" surface="ivory" className="pt-10 md:pt-16 lg:pt-20">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-6 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <Eyebrow>{eyebrow}</Eyebrow>
              <HeartbeatToLeaf />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <Heading as="h1" className="text-navy">
                {title}
              </Heading>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <Text variant="lead" className="max-w-[58ch]">
                {subtitle}
              </Text>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap gap-3 pt-1"
            >
              <LinkButton href="/childcare" variant="primary" size="lg">
                <span>{primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
              <LinkButton href="/foundation" variant="secondary" size="lg">
                {secondaryCta}
              </LinkButton>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-border bg-sage/45 p-8">
              <div className="flex h-full flex-col items-center justify-center border border-dashed border-teal/30 p-6 text-center">
                <span className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal">
                  Bilaspur · Chhattisgarh
                </span>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {imagePlaceholder}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </Section>
  );
}
