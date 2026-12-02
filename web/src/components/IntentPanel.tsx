'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Arrow } from './Arrow';
import type { IntentField } from '@/lib/evidence';

export type PanelIntent = {
  opId: string;
  title: string;
  status: string;
  fields: IntentField[];
  newImplShort: string;
  newCodehashShort: string;
  executeTx: string | null;
  executeUrl: string | null;
};

const FOCUSABLE = 'a[href], button:not([disabled])';

/** Janus Lens intent card with real data, the mobile "show all" toggle, the
 *  inspect button and the mobile bottom sheet. There is no sign action here:
 *  guardian signing only happens offline in Janus Lens. */
export function IntentPanel({ intent, opShort }: { intent: PanelIntent; opShort: string }) {
  const [expanded, setExpanded] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drag, setDrag] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const router = useRouter();
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dragStart = useRef<number | null>(null);
  const dragDelta = useRef(0);

  const mobileRows = [
    { key: 'new impl', value: intent.newImplShort },
    { key: 'codehash', value: intent.newCodehashShort },
    { key: 'signature', value: 'ML-DSA-87 · pqcVerify ✓', verified: true },
  ];

  const inspect = () => {
    if (window.matchMedia('(min-width: 768px)').matches) {
      router.push('/lens');
      return;
    }
    window.history.pushState({ janusSheet: true }, '');
    setSheetOpen(true);
  };

  const closeSheet = useCallback(() => {
    if (window.history.state?.janusSheet) window.history.back();
    else setSheetOpen(false);
  }, []);

  useEffect(() => {
    const onPop = () => setSheetOpen(false);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    document.body.classList.add('is-locked');
    window.dispatchEvent(new Event('janus:lock-scroll'));
    const trigger = triggerRef.current;
    sheetRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSheet();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const items = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('is-locked');
      window.dispatchEvent(new Event('janus:unlock-scroll'));
      document.removeEventListener('keydown', onKey);
      trigger?.focus({ preventScroll: true });
    };
  }, [sheetOpen, closeSheet]);

  // Drag the grabber or header down to dismiss.
  const onPointerDown = (e: ReactPointerEvent) => {
    dragStart.current = e.clientY;
    dragDelta.current = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    if (dragStart.current === null) return;
    dragDelta.current = Math.max(0, e.clientY - dragStart.current);
    setDrag(dragDelta.current);
  };
  const onPointerUp = () => {
    if (dragStart.current === null) return;
    const shouldClose = dragDelta.current > 110;
    dragStart.current = null;
    dragDelta.current = 0;
    if (shouldClose) closeSheet();
    setDrag(0);
  };

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1400);
    } catch {
      setCopied(null);
    }
  };

  return (
    <>
      <div className={`intent${expanded ? ' is-open' : ''}`}>
        <div className="intent-head">
          <span>
            Janus Lens<span className="d-only"> · upgrade {opShort}</span>
          </span>
          <span className="status">{intent.status}</span>
        </div>
        <dl className="intent-rows rows-all">
          {intent.fields.map((f) => (
            <div key={f.key} className={`intent-row${f.verified ? ' verified' : ''}`}>
              <dt>{f.key}</dt>
              <dd>{f.display}</dd>
            </div>
          ))}
        </dl>
        <dl className="intent-rows rows-mobile">
          {mobileRows.map((r) => (
            <div key={r.key} className={`intent-row${r.verified ? ' verified' : ''}`}>
              <dt>{r.key}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          className="intent-more"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          <span>{expanded ? 'Show 3 fields' : 'Show all 7 fields'}</span>
          <span aria-hidden="true">{expanded ? '−' : '+'}</span>
        </button>
      </div>
      <p className="intent-source caption">
        Real Diana data. opId {opShort}, executed in{' '}
        {intent.executeUrl ? (
          <a href={intent.executeUrl} target="_blank" rel="noreferrer">
            {intent.executeTx?.slice(0, 10)}…
          </a>
        ) : (
          'the evidence log'
        )}
      </p>
      <button ref={triggerRef} type="button" className="btn btn-obsidian btn-block-m" onClick={inspect}>
        <span>Inspect an intent</span>
        <Arrow />
      </button>

      <div className={`sheet-root${sheetOpen ? ' is-open' : ''}`} inert={!sheetOpen}>
        <div className="scrim" onClick={closeSheet} aria-hidden="true" />
        <div
          ref={sheetRef}
          className={`sheet${drag ? ' is-dragging' : ''}`}
          data-lenis-prevent
          style={drag ? ({ '--drag': `${drag}px` } as React.CSSProperties) : undefined}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-title"
        >
          <div
            className="grabber"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <span className="sr-only">Drag down to close</span>
          </div>
          <div
            className="sheet-head"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div className="sheet-meta">
              <span>Janus Lens · {opShort}</span>
              <span className="status">{intent.status}</span>
            </div>
            <h2 id="sheet-title">{intent.title}</h2>
          </div>
          <div className="sheet-body">
            {intent.fields.map((f) => (
              <div key={f.key} className={`sheet-field${f.verified ? ' verified' : ''}`}>
                <div>
                  <div className="k">{f.sheetKey}</div>
                  <div className="v">{f.sheetDisplay}</div>
                </div>
                {f.copy ? (
                  <button type="button" className="copy-btn" onClick={() => copy(f.key, f.copy as string)}>
                    {copied === f.key ? 'COPIED' : 'COPY'}
                    <span className="sr-only"> {f.sheetKey}</span>
                  </button>
                ) : (
                  <span className="check" aria-label="verified">
                    ✓
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="sheet-foot">
            <Link className="btn btn-obsidian" href="/lens">
              <span>Open in Janus Lens (desktop)</span>
              <Arrow />
            </Link>
            <p>Signing happens offline in Janus Lens, never in this browser.</p>
          </div>
        </div>
      </div>
    </>
  );
}
