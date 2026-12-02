/** 28px gate glyph: an arch in ink with a dashed inner arch and a gold centre
 *  line. On the solid ink card the strokes switch to parchment. */
export function GateGlyph({ onInk = false }: { onInk?: boolean }) {
  const stroke = onInk ? '#F6F1E4' : '#1E36A8';
  return (
    <svg className="glyph" width="24" height="28" viewBox="0 0 24 28" fill="none" aria-hidden="true">
      <path d="M1.5 27.5V11a10.5 10.5 0 0 1 21 0v16.5" stroke={stroke} strokeWidth="1" />
      <path className="dash" d="M6 27.5V12a6 6 0 0 1 12 0v15.5" stroke={stroke} strokeWidth="1" opacity="0.8" />
      <path d="M12 2v25.5" stroke="#C9A24A" strokeWidth="1" />
    </svg>
  );
}
