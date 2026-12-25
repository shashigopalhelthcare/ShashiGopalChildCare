import { cn } from '@/lib/utils';
import { BrandedLoader } from './BrandedLoader';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-sm bg-sage/60', className)}
    />
  );
}

export function SectionSkeleton() {
  return <BrandedLoader variant="section" />;
}
