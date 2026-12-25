export function BilingualStatusBadge({
  status,
  hasHi,
}: {
  status: string;
  hasHi: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span
        className={
          status === 'published'
            ? 'rounded-sm bg-sage px-2 py-0.5 font-medium text-green'
            : 'rounded-sm bg-ivory px-2 py-0.5 font-medium text-ink-muted'
        }
      >
        {status}         
      </span>
      <span
        className={
          hasHi
            ? 'rounded-sm bg-sage/60 px-2 py-0.5 text-green'
            : 'rounded-sm bg-red/10 px-2 py-0.5 font-medium text-red'
        }
      >
        {hasHi ? 'EN + HI ✓' : 'HI Missing'}
      </span>
    </div>
  );
}
