import { useEffect, useRef, useState, type ReactNode } from 'react';

export type CartMode = 'closed' | 'hover' | 'pinned';
type Props = { count: number; children: ReactNode };

export default function CartMenu({ count, children }: Props) {
  const [mode, onMode] = useState<CartMode>('closed');
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const open = mode !== 'closed';
  const label = count.toLocaleString('fa-IR');

  useEffect(() => {
    if (!open) return;
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (wrapper.current?.contains(document.activeElement)) button.current?.focus();
        onMode('closed');
      }
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !wrapper.current?.contains(event.target)) onMode('closed');
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open, onMode]);

  return (
    <div id="cart-wrap" data-mode={mode} ref={wrapper} className={open ? 'cart-wrap is-open' : 'cart-wrap'}
      onClick={event => { if (event.target instanceof Element && event.target.closest('a')) onMode('closed'); }}
      onPointerEnter={event => { if (event.pointerType === 'mouse' && !open) onMode('hover'); }}
      onPointerLeave={() => { if (mode === 'hover') onMode('closed'); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) onMode('closed'); }}>
      <button className="cart" id="cart-btn" aria-label={`سبد خرید، ${label} کالا`} ref={button} type="button"
        aria-expanded={open} aria-controls="cart-panel" onClick={() => onMode(mode === 'pinned' ? 'closed' : 'pinned')}>
        <span>
          <svg className="icon" aria-hidden="true" focusable="false"><use href="#i-cart" /></svg>
          <span className="cart-txt" aria-hidden="true">سبد خرید</span><span className="sr-only">سبد خرید </span>
        </span>
        <b id="cart-count" data-empty={count === 0}>{label}</b><span className="sr-only"> کالا</span>
      </button>
      {mode === 'pinned' && <button className="drawer-close" type="button" aria-label="بستن سبد خرید"
        onClick={() => { onMode('closed'); button.current?.focus(); }}>×</button>}
      {children}
    </div>
  );
}
