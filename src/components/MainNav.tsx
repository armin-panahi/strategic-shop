import { useRef, useState } from 'react';
import type { ShopMenuItem } from '../types';
import { Link } from '@tanstack/react-router';
import StoreLink from './StoreLink';
import { stripEmoji } from './shop-content';
import type { CategoryListProps } from './CategoryLink';
import CategoryNav from './CategoryNav';

function ShortcutIcon({ name }: { name: string }) {
  return <svg className="icon menu-shortcut" aria-hidden="true" viewBox="0 0 24 24">
    {name === 'clock' ? <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>
      : name === 'discount' ? <><path d="m6 18 12-12" /><circle cx="7" cy="7" r="2" /><circle cx="17" cy="17" r="2" /></>
      : <use href={`#i-${name}`} />}
  </svg>;
}

export default function MainNav({ categories, categoryId, menu }: CategoryListProps & { menu: readonly ShopMenuItem[] }) {
  const toggle = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const [dismissed, setDismissed] = useState(false);
  function close(restoreFocus = false) {
    const mobileOpen = toggle.current?.checked;
    if (toggle.current) toggle.current.checked = false;
    if (restoreFocus) {
      if (mobileOpen) toggle.current?.focus();
      else trigger.current?.focus();
    }
    setDismissed(true);
  }
  return (
    <>
        <input ref={toggle} className="sr-only menu-toggle" type="checkbox" id="menu-toggle"
          onKeyDown={event => { if (event.key === 'Escape' && event.currentTarget.checked) close(true); }}
          aria-controls="primary-nav" />
        <label className="burger" htmlFor="menu-toggle">
          <span className="sr-only">باز و بسته کردن منوی اصلی</span>
          <span className="bars" /><span aria-hidden="true" className="burger-text">دسته‌بندی‌ها</span>
        </label>
        <label className="scrim" htmlFor="menu-toggle" aria-hidden="true" />
        <nav onClick={(event) => { if (event.target instanceof Element && event.target.closest('a')) close(Boolean(event.target.closest('.mega-panel'))); }} onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); close(true); } }} className="main-nav" id="primary-nav" aria-label="منوی اصلی">
          <ul id="nav-list">
            <li className="mega" data-dismissed={dismissed || undefined}
              onMouseEnter={() => setDismissed(false)}
              onFocus={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setDismissed(false);
              }}>
              <Link ref={trigger} activeOptions={{ exact: true, includeHash: true }} to="/" hash="categories" search={{}}>
                <svg className="icon" aria-hidden="true" focusable="false"><use href="#i-menu" /></svg>
                دسته‌بندی کالاها
              </Link>
              <CategoryNav menu categories={categories} categoryId={categoryId} />
            </li>
            <li className="menu-desktop"><Link to="/" search={{ all: true }}>همه کالاها</Link></li>
            <li><Link to="/recent" search={{}}><ShortcutIcon name="clock" />بازدیدهای اخیر</Link></li>
            <li><Link to="/checkout" search={{}}><ShortcutIcon name="cart" />تسویه حساب</Link></li>
            {menu.map(item => {
              const duplicate = categories.some(category => item.href === '#' + category.slug);
              return <li key={item.label} className={duplicate ? 'menu-desktop' : undefined}>
                <StoreLink list href={item.href} className={item.href === '#offers' ? 'menu-offer' : ''}>
                  <ShortcutIcon name={item.href === '#offers' ? 'discount' : item.href === '#contact' ? 'phone' : 'chevron-right'} />
                  {stripEmoji(item.label)}
                </StoreLink>
              </li>;
            })}
          </ul>
        </nav>
    </>
  );
}
