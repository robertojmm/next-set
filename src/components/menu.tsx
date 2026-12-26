import Link from 'next/link';
import type { ReactNode } from 'react';

import { Icon, type IconName } from './icon';

export const MENU_ROW = 'flex min-h-14 w-full items-center gap-3.5 px-4 py-2 text-left';

export function MenuGroup({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col divide-y divide-neutral-800 overflow-hidden rounded-xl bg-neutral-900">
      {children}
    </section>
  );
}

export function MenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: IconName;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`${MENU_ROW} hover:bg-neutral-800`}>
      <Icon name={icon} />
      <span className="flex-1">{children}</span>
      <Icon name="chevron" className="size-4.5 text-neutral-400" />
    </Link>
  );
}
