import Link from 'next/link';

type Surface = 'parchment' | 'ink' | 'obsidian';

const MARK: Record<Surface, string> = {
  parchment: '/brand/janus-mark-ink.svg',
  ink: '/brand/janus-mark-on-ink.svg',
  obsidian: '/brand/janus-mark-on-obsidian.svg',
};

/** The gate mark plus the Newsreader wordmark. The mark's cut-outs are filled
 *  with the surface colour, so pick the SVG that matches the background. */
export function Logo({ surface = 'parchment', href = '/' }: { surface?: Surface; href?: string }) {
  return (
    <Link href={href} className="lockup" aria-label="JanusLabs home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={MARK[surface]} alt="" width={22} height={30} />
      <span className="wordmark" aria-hidden="true">
        Janus<em>Labs</em>
      </span>
    </Link>
  );
}
