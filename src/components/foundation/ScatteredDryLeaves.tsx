interface DryLeafSpec {
  top: string;
  left: string;
  size: number;
  rotate: number;
  opacity: number;
  variant: 0 | 1 | 2;
  color: string;
  veinColor: string;
  hideOnMobile?: boolean;
}

const DRY_LEAVES: DryLeafSpec[] = [
  { top: '4%', left: '78%', size: 28, rotate: -24, opacity: 0.16, variant: 0, color: '#8C6B48', veinColor: '#5C4328' },
  { top: '12%', left: '8%', size: 24, rotate: 42, opacity: 0.13, variant: 1, color: '#6E7D54', veinColor: '#4A5736', hideOnMobile: true },
  { top: '22%', left: '90%', size: 24, rotate: 118, opacity: 0.15, variant: 2, color: '#A38158', veinColor: '#6E5232' },
  { top: '34%', left: '5%', size: 28, rotate: -56, opacity: 0.14, variant: 0, color: '#7D6A4A', veinColor: '#52432B' },
  { top: '45%', left: '92%', size: 24, rotate: -112, opacity: 0.13, variant: 2, color: '#68784E', veinColor: '#43502F', hideOnMobile: true },
  { top: '57%', left: '7%', size: 26, rotate: 22, opacity: 0.15, variant: 0, color: '#9B7B54', veinColor: '#664E32' },
  { top: '68%', left: '89%', size: 26, rotate: 135, opacity: 0.14, variant: 1, color: '#8E6B47', veinColor: '#5B4229' },
  { top: '79%', left: '6%', size: 25, rotate: -40, opacity: 0.13, variant: 2, color: '#6B7B52', veinColor: '#455233', hideOnMobile: true },
  { top: '89%', left: '91%', size: 28, rotate: -65, opacity: 0.15, variant: 0, color: '#8E6D49', veinColor: '#5B432A' },
  { top: '95%', left: '12%', size: 22, rotate: 18, opacity: 0.14, variant: 1, color: '#7A6847', veinColor: '#4E412A', hideOnMobile: true },
];

function DryLeafSvg({
  variant,
  color,
  veinColor,
}: {
  variant: 0 | 1 | 2;
  color: string;
  veinColor: string;
}) {
  if (variant === 0) {
    return (
      <svg viewBox="0 0 36 22" className="h-full w-full" fill="none">
        <path
          d="M2 12 C9 2, 23 1, 34 10 C24 20, 10 20, 2 12 Z"
          fill={color}
        />
        <path
          d="M1 12 Q16 10, 31 10.5"
          stroke={veinColor}
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === 1) {
    return (
      <svg viewBox="0 0 36 18" className="h-full w-full" fill="none">
        <path
          d="M1 9 C10 2, 24 3, 35 9 C24 15, 10 16, 1 9 Z"
          fill={color}
        />
        <path
          d="M2 9 Q18 8.5, 32 9"
          stroke={veinColor}
          strokeOpacity="0.45"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 34 24" className="h-full w-full" fill="none">
      <path
        d="M3 16 C8 5, 21 2, 31 8 C26 17, 15 22, 3 16 Z"
        fill={color}
      />
      <path
        d="M3 16 Q16 11, 28 9"
        stroke={veinColor}
        strokeOpacity="0.48"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ScatteredDryLeaves() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {DRY_LEAVES.map((leaf, idx) => (
        <div
          key={idx}
          className={leaf.hideOnMobile ? 'hidden md:block absolute' : 'absolute'}
          style={{
            top: leaf.top,
            left: leaf.left,
            width: `${leaf.size}px`,
            height: `${Math.round(leaf.size * 0.68)}px`,
            opacity: leaf.opacity,
            transform: `rotate(${leaf.rotate}deg)`,
          }}
        >
          <DryLeafSvg
            variant={leaf.variant}
            color={leaf.color}
            veinColor={leaf.veinColor}
          />
        </div>
      ))}
    </div>
  );
}
