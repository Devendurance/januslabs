import Link from 'next/link';
import type { ReactNode } from 'react';
import { Arrow } from './Arrow';

type Variant = 'solid' | 'line' | 'obsidian';

type Props = {
  href: string;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

/** Line-art button: 0 radius, 1px stroke, 8px corner drafting ticks that grow
 *  to 14px on hover. External links open in a new tab. */
export function LineButton({ href, variant = 'solid', arrow = false, className = '', children }: Props) {
  const cls = `btn btn-${variant} ${className}`.trim();
  const external = /^https?:/.test(href);
  const content = (
    <>
      <span>{children}</span>
      {arrow ? <Arrow /> : null}
    </>
  );
  if (external) {
    return (
      <a className={cls} href={href} target="_blank" rel="noreferrer">
        {content}
      </a>
    );
  }
  return (
    <Link className={cls} href={href}>
      {content}
    </Link>
  );
}
