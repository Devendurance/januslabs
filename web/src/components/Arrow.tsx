/** 14px hairline arrow, 1px stroke. */
export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M1 7h11.5M8 2.5 12.5 7 8 11.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** The ↗ set in Geist, never the emoji presentation. */
export function NorthEast() {
  return <span className="arrow-ne">{'↗︎'}</span>;
}
