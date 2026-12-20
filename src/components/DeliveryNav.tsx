import { FavoritesLink } from './Favorites';
import { Link, useLocation } from '@tanstack/react-router';
import { useRef } from 'react';
import { useDelivery } from '../hooks/useDelivery';

function Pin() {
  return <svg className="icon" aria-hidden="true"><use href="#i-pin" /></svg>;
}

export default function DeliveryNav({ count, home }: { count: number; home: boolean }) {
  const { address, setAddress } = useDelivery();
  const account = useRef<HTMLDialogElement>(null);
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
        <Link aria-label="خانه" to="/" search={{}} activeOptions={{ exact: true, includeHash: true }} data-selected={home && !hash}
          onClick={() => window.scrollTo(0, 0)}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M3 11Q3 9 5 7.5L10 3Q12 1.5 14 3L19 7.5Q21 9 21 11V18Q21 22 17 22H7Q3 22 3 18Z" />
            <path stroke="var(--surface)" d="M9 14q3 3 6 0" />
          </svg>
        </Link>
        <Link aria-label="دسته‌ها" to="/" search={{}} hash="categories" data-selected={home && hash === 'categories'} activeOptions={{ exact: true, includeHash: true }}
          onClick={() => document.getElementById('categories')?.scrollIntoView()}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{[2,14].flatMap(x => [3,13].map(y =>
            <rect key={x + '-' + y} x={x} y={y} width="8" height="8" rx="3" />))}</svg>
        </Link>
        <button type="button" aria-label={`سبد خرید، ${count.toLocaleString("fa-IR")} کالا`} aria-controls="cart-panel"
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
          {count > 0 && <b>{count.toLocaleString('fa-IR')}</b>}
        </button>
        <a href="#contact" aria-label="راه‌های تماس" onClick={event => {
          event.preventDefault();
          document.getElementById('contact')?.scrollIntoView();
        }}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 20 2 21l1-5a10 10 0 1 1 3 4Z M8 14q4 4 8 0" />
          </svg>
        </a>
        <button type="button" aria-haspopup="dialog" aria-label="منوی من" onClick={() => account.current?.showModal()}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" /><circle cx="12" cy="9" r="3" /><path d="M6 20c0-8 12-8 12 0" />
          </svg>
        </button>
        <a className="dock-support" href="tel:+989121234567" aria-label="تماس با پشتیبانی">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 13v-2a8 8 0 0 1 16 0v3q0 7-8 7" />
            <rect x="2" y="11" width="5" height="7" rx="2" /><rect x="17" y="11" width="5" height="7" rx="2" />
          </svg>
        </a>
      </nav>
      <dialog ref={account} className="address-dialog account-menu" aria-label="منوی من">
        <form method="dialog" onClick={event => {
          if (event.target instanceof Element && event.target.closest('a')) account.current?.close();
        }}>
          <FavoritesLink mobile />
          <Link to="/recent" search={{}}>بازدیدهای اخیر</Link>
          <button type="button" onClick={() => { account.current?.close(); edit(); }}>آدرس تحویل</button>
          <button className="btn" type="submit">بستن</button>
        </form>
      </dialog>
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
