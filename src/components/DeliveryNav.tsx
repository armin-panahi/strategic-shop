import { FavoritesLink } from './Favorites';
import { Link, useLocation } from '@tanstack/react-router';
import { useRef } from 'react';
import { useDelivery } from '../hooks/useDelivery';

function Pin() {
  return <svg className="icon" aria-hidden="true"><use href="#i-pin" /></svg>;
}

export default function DeliveryNav({ count, home }: { count: number; home: boolean }) {
  const { address, setAddress } = useDelivery();
  const wasOpen = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const hash = useLocation({ select: location => location.hash });

  function edit() {
    if (input.current) input.current.value = address;
    dialog.current?.showModal();
    input.current?.focus();
  }

  return (
    <>
      <button className="delivery" type="button" onClick={edit} aria-haspopup="dialog"
        aria-label={address ? `ویرایش آدرس تحویل، ${address}` : 'انتخاب آدرس تحویل'}>
        <Pin /><span>{address || 'انتخاب آدرس تحویل'}</span><svg className="icon icon--mirror" aria-hidden="true"><use href="#i-chevron-right" /></svg>
      </button>
      <FavoritesLink />
      <nav className="dock" aria-label="دسترسی سریع">
        <Link to="/" search={{}} activeOptions={{ exact: true, includeHash: true }} data-selected={home && !hash}
          onClick={() => window.scrollTo(0, 0)}>
          <svg className="icon" aria-hidden="true"><path d="M3 10 12 3l9 7v10H15v-7H9v7H3Z" /></svg>خانه
        </Link>
        <Link to="/" search={{}} hash="categories" data-selected={home && hash === 'categories'} activeOptions={{ exact: true, includeHash: true }}
          onClick={() => document.getElementById('categories')?.scrollIntoView()}>
          <svg className="icon" aria-hidden="true">{[3,13].flatMap(x => [3,13].map(y =>
            <rect key={x + '-' + y} x={x} y={y} width="8" height="8" rx="2" />))}</svg>دسته‌ها
        </Link>
        <FavoritesLink mobile />
        <button type="button" aria-haspopup="dialog" onClick={edit}><Pin />{address ? 'آدرس من' : 'آدرس تحویل'}</button>
        <button type="button" aria-controls="cart-panel"
          onPointerDown={() => {
            wasOpen.current = document.getElementById('cart-btn')?.getAttribute('aria-expanded') === 'true';
          }}
          onClick={event => {
          if (event.detail && wasOpen.current) return;
          const cart = document.getElementById('cart-btn');
          cart?.focus({ preventScroll: true });
          cart?.click();
        }}>
          <svg className="icon" aria-hidden="true"><use href="#i-cart" /></svg>
          سبد خرید{count > 0 && <b>{count.toLocaleString('fa-IR')}</b>}
        </button>
      </nav>
      <dialog className="address-dialog" ref={dialog} aria-labelledby="delivery-title">
        <form method="dialog" onSubmit={() => setAddress(input.current?.value.trim() ?? '')}>
          <h2 id="delivery-title">آدرس تحویل</h2>
          <label htmlFor="delivery-input">شهر، خیابان، پلاک و واحد</label>
          <textarea id="delivery-input" rows={3} ref={input} autoComplete="street-address" />
          <p>این آدرس در تسویه‌حساب استفاده می‌شود و با بارگذاری مجدد صفحه پاک می‌شود.</p>
          <div>
            <button type="submit" className="btn btn--green">تأیید آدرس</button>
            <button type="button" className="btn btn--outline" onClick={() => dialog.current?.close()}>انصراف</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
