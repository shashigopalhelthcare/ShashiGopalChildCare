'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface AdminNavSection {
  group: string;
  items: { href: string; label: string }[];
}

export function AdminSidebarNav({ sections }: { sections: AdminNavSection[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="space-y-4 p-3">
      {sections.map((section) => (
        <div key={section.group}>
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gold/80">
            {section.group}
          </p>
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'block rounded-sm px-3 py-1.5 text-sm transition-colors',
                    isActive
                      ? 'bg-ivory/15 font-medium text-gold'
                      : 'text-ivory/90 hover:bg-ivory/10 hover:text-gold'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
