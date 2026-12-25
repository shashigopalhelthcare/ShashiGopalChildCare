'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { LeafProgramNode } from './LeafProgramNode';

export interface FoundationStoryItem {
  slug: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageSrc: string;
  imageAlt: string;
  isConclusion?: boolean;
}

interface RootScrollJourneyProps {
  items: FoundationStoryItem[];
}

interface LayoutMetrics {
  width: number;
  height: number;
  rowYs: number[];
}

interface LeafNode {
  x: number;
  y: number;
  angle: number;
  scale: number;
  tone: 'sage' | 'forest';
  progressAt: number;
}

interface StemNode {
  d: string;
  progressAt: number;
}

function buildOrganicRootPaths(metrics: LayoutMetrics) {
  const { width, height, rowYs } = metrics;
  if (width === 0 || height === 0 || rowYs.length === 0) {
    return {
      mainD: '',
      ridgeD: '',
      stems: [] as StemNode[],
      branches: [] as StemNode[],
      leaves: [] as LeafNode[],
    };
  }

  const isMobile = width < 768;
  const pts: [number, number][] = [];

  if (isMobile) {
    pts.push([16, 0]);
    rowYs.forEach((y, i) => {
      const wobble = i % 2 === 0 ? 12 : 20;
      pts.push([wobble, y]);
    });
    pts.push([15, height - 28]);
  } else {
    // Sweep cleanly along outer corridor so root never crosses leaf text/photos
    pts.push([width * 0.78, 0]);
    rowYs.forEach((y, i) => {
      const jitter = (i % 3 === 0 ? 0.008 : -0.006) * width;
      const x = i % 2 === 0 ? width * 0.1 + jitter : width * 0.9 + jitter;
      pts.push([x, y]);
    });
    pts.push([width * 0.52, height - 48]);
  }

  const buildSpline = (offsetX = 0, offsetY = 0) => {
    let d = `M ${Math.round(pts[0][0] + offsetX)} ${Math.round(pts[0][1] + offsetY)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const midY = (y0 + y1) / 2;
      const cp1x = x0 + (i % 2 === 0 ? 10 : -10) + offsetX;
      const cp2x = x1 + (i % 2 === 0 ? -14 : 14) + offsetX;
      d += ` C ${Math.round(cp1x)} ${Math.round(midY + offsetY)}, ${Math.round(cp2x)} ${Math.round(midY + offsetY)}, ${Math.round(x1 + offsetX)} ${Math.round(y1 + offsetY)}`;
    }
    return d;
  };

  const stems: StemNode[] = [];
  const branches: StemNode[] = [];
  const leaves: LeafNode[] = [];
  const totalRows = rowYs.length;

  rowYs.forEach((y, i) => {
    const progressAt = Math.min(0.92, (i + 0.35) / (totalRows + 0.5));

    if (isMobile) {
      const rootX = i % 2 === 0 ? 12 : 20;
      stems.push({
        d: `M ${rootX} ${Math.round(y)} Q ${rootX + 10} ${Math.round(y - 6)}, ${rootX + 20} ${Math.round(y - 2)}`,
        progressAt,
      });
      leaves.push({
        x: rootX + 4,
        y: y - 72,
        angle: -34,
        scale: 0.65,
        tone: i % 2 === 0 ? 'sage' : 'forest',
        progressAt,
      });
    } else {
      const stemOnLeft = i % 2 === 0;
      const rootX = pts[i + 1][0];
      const leafAttachX = stemOnLeft ? width * 0.135 : width * 0.865;
      const dir = stemOnLeft ? 1 : -1;

      // Visible petiole stem connecting the winding root directly into the leaf's stem
      stems.push({
        d: `M ${Math.round(rootX)} ${Math.round(y)} Q ${Math.round((rootX + leafAttachX) / 2)} ${Math.round(y - 10)}, ${Math.round(leafAttachX)} ${Math.round(y - 2)}`,
        progressAt,
      });

      // Delicate secondary rootlet tapering off the opposite side of the bend
      const branchEndX = rootX - dir * Math.min(68, width * 0.055);
      branches.push({
        d: `M ${Math.round(rootX)} ${Math.round(y + 18)} Q ${Math.round(rootX - dir * 32)} ${Math.round(y + 26)}, ${Math.round(branchEndX)} ${Math.round(y + 44)}`,
        progressAt: Math.min(0.95, progressAt + 0.02),
      });

      // Accent leaves sprouting along the bend between sections
      if (i > 0) {
        const prevY = rowYs[i - 1];
        const midY = (prevY + y) * 0.5;
        const midX = width * 0.5 + (stemOnLeft ? -18 : 18);
        leaves.push({
          x: midX,
          y: midY,
          angle: stemOnLeft ? -34 : -146,
          scale: 0.78,
          tone: i % 2 === 0 ? 'sage' : 'forest',
          progressAt: Math.max(0.05, progressAt - 0.06),
        });
      }
    }
  });

  return {
    mainD: buildSpline(0, 0),
    ridgeD: buildSpline(-1.5, -1),
    stems,
    branches,
    leaves,
  };
}

function ScrollAccent({
  d,
  stroke,
  strokeWidth,
  targetOpacity,
  progressAt,
  scrollYProgress,
  isMinimal,
}: {
  d: string;
  stroke: string;
  strokeWidth: number;
  targetOpacity: number;
  progressAt: number;
  scrollYProgress: MotionValue<number>;
  isMinimal: boolean;
}) {
  const start = Math.max(0, progressAt - 0.08);
  const end = Math.min(1, progressAt + 0.04);
  const opacity = useTransform(scrollYProgress, [start, end], [0, targetOpacity]);

  if (isMinimal) {
    return (
      <path
        d={d}
        stroke={stroke}
        strokeOpacity={targetOpacity}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    );
  }

  return (
    <motion.path
      d={d}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      style={{ opacity }}
    />
  );
}

function ScrollLeaf({
  leaf,
  scrollYProgress,
  isMinimal,
}: {
  leaf: LeafNode;
  scrollYProgress: MotionValue<number>;
  isMinimal: boolean;
}) {
  const start = Math.max(0, leaf.progressAt - 0.06);
  const end = Math.min(1, leaf.progressAt + 0.05);
  const opacity = useTransform(scrollYProgress, [start, end], [0, 0.84]);
  const fillColor = leaf.tone === 'forest' ? '#4C7240' : '#73985B';
  const veinColor = leaf.tone === 'forest' ? '#2F4D26' : '#4E6E3B';

  const shape = (
    <>
      <path
        d="M 0 0 C 6 -8, 17 -10, 25 0 C 17 10, 6 8, 0 0 Z"
        fill={fillColor}
      />
      <path
        d="M 1 0 Q 12 -0.8, 22 0"
        stroke={veinColor}
        strokeOpacity="0.55"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );

  if (isMinimal) {
    return (
      <g
        opacity={0.84}
        transform={`translate(${Math.round(leaf.x)}, ${Math.round(leaf.y)}) rotate(${leaf.angle}) scale(${leaf.scale})`}
      >
        {shape}
      </g>
    );
  }

  return (
    <motion.g
      style={{ opacity }}
      transform={`translate(${Math.round(leaf.x)}, ${Math.round(leaf.y)}) rotate(${leaf.angle}) scale(${leaf.scale})`}
    >
      {shape}
    </motion.g>
  );
}

export function RootScrollJourney({ items }: RootScrollJourneyProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);

  const [metrics, setMetrics] = useState<LayoutMetrics>({
    width: 1200,
    height: 2800,
    rowYs: [],
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const rect = container.getBoundingClientRect();
      const nextWidth = Math.round(rect.width);
      const nextHeight = Math.round(rect.height);
      const nextRowYs = rowRefs.current
        .filter((el): el is HTMLElement => el !== null)
        .map((el) => Math.round(el.offsetTop + el.offsetHeight * 0.5));

      setMetrics((prev) => {
        if (
          prev.width === nextWidth &&
          prev.height === nextHeight &&
          prev.rowYs.length === nextRowYs.length &&
          prev.rowYs.every((y, idx) => y === nextRowYs[idx])
        ) {
          return prev;
        }
        return { width: nextWidth, height: nextHeight, rowYs: nextRowYs };
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    rowRefs.current.forEach((el) => {
      if (el) ro.observe(el);
    });

    return () => ro.disconnect();
  }, [items.length]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 25%', 'end 82%'],
  });

  const pathLength: MotionValue<number> = useTransform(
    scrollYProgress,
    [0, 1],
    [0.03, 1]
  );

  const { mainD, ridgeD, stems, branches, leaves } = useMemo(
    () => buildOrganicRootPaths(metrics),
    [metrics]
  );

  const isMobile = metrics.width < 768;

  return (
    <div
      ref={containerRef}
      className="relative mx-auto max-w-7xl overflow-x-clip px-4 pb-16 sm:px-6 lg:px-8"
    >
      {/* Subtle, Tapered Bark-Textured Growing Root System */}
      {mainD ? (
        <svg
          width={metrics.width}
          height={metrics.height}
          viewBox={`0 0 ${metrics.width} ${metrics.height}`}
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-85"
        >
          <defs>
            <linearGradient id="bark-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#563D27" />
              <stop offset="50%" stopColor="#755539" />
              <stop offset="100%" stopColor="#8E6B4B" />
            </linearGradient>
          </defs>

          {/* Main Growing Root (single GPU-lightweight animated path) */}
          {isMinimal ? (
            <>
              <path
                d={mainD}
                stroke="url(#bark-grad)"
                strokeWidth={isMobile ? 7 : 12}
                strokeLinecap="round"
              />
              <path
                d={ridgeD}
                stroke="#B58E69"
                strokeOpacity="0.38"
                strokeWidth={isMobile ? 1.8 : 3}
                strokeLinecap="round"
              />
            </>
          ) : (
            <motion.path
              d={mainD}
              stroke="url(#bark-grad)"
              strokeWidth={isMobile ? 7 : 12}
              strokeLinecap="round"
              style={{ pathLength }}
            />
          )}

          {/* Connecting Petiole Stems into Each Botanical Leaf */}
          {stems.map((stem, sIdx) => (
            <ScrollAccent
              key={`stem-${sIdx}`}
              d={stem.d}
              stroke="#6B4E33"
              strokeWidth={isMobile ? 3 : 5}
              targetOpacity={0.86}
              progressAt={stem.progressAt}
              scrollYProgress={scrollYProgress}
              isMinimal={isMinimal}
            />
          ))}

          {/* Tapered Secondary Rootlets */}
          {branches.map((branch, bIdx) => (
            <ScrollAccent
              key={`branch-${bIdx}`}
              d={branch.d}
              stroke="#7A5B40"
              strokeWidth={2.2}
              targetOpacity={0.65}
              progressAt={branch.progressAt}
              scrollYProgress={scrollYProgress}
              isMinimal={isMinimal}
            />
          ))}

          {/* Sprouting Accent Leaves Along the Root */}
          {leaves.map((leaf, lIdx) => (
            <ScrollLeaf
              key={`leaf-${lIdx}`}
              leaf={leaf}
              scrollYProgress={scrollYProgress}
              isMinimal={isMinimal}
            />
          ))}
        </svg>
      ) : null}

      {/* 7 Sequential Unfolding Botanical Leaf Programs */}
      <div>
        {items.map((item, idx) => (
          <LeafProgramNode
            key={item.slug}
            item={item}
            index={idx}
            isMinimal={isMinimal}
            registerRef={(el) => {
              rowRefs.current[idx] = el;
            }}
          />
        ))}
      </div>
    </div>
  );
}
