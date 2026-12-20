import SearchHistory from './SearchHistory';
import { useSearchHistory } from '../hooks/useSearchHistory';
import { Link, useSearch } from '@tanstack/react-router';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { catalogResults } from '../catalog/sort-products';
import { selectionView } from '../features/products/selection';
import { qtyOf } from '../features/cart/cart';
import { useCartStore } from '../hooks/useCartStore';
import { useCatalog } from '../hooks/useCatalog';
import type { ProductItem } from '../types';
import './SearchBox.css';

type SearchBoxProps = {
  path: string;
  categoryId: number | null;
  productCount: number;
  query: string;
  onSearch: (text: string) => void;
};

function Suggestion({ item, close }: { item: ProductItem; close: () => void }) {
  const { product, art, soldOut, stock, price, oldPrice } = item;
  const quantity = useCartStore(s => qtyOf(s.lines, product.id));
  const add = useCartStore(s => s.add);
  const limit = quantity >= stock;
  const count = quantity > 0 ? `${quantity.toLocaleString('fa-IR')} در سبد` : '';
  const action = limit ? 'حداکثر' : 'افزودن به سبد خرید';
  return (
    <li className="suggestion">
      <Link to="/product/$productId" params={{ productId: String(product.id) }} search={{}} onClick={close}>
        {art ? <img src={`./assets/images/products/small/${art}.webp`} width="56" height="56" alt="" /> :
          <span aria-hidden="true">{product.emoji}</span>}
        <span>
          <strong>{product.name}</strong> <small>{product.unit}</small>
          <span className="suggestion-price">
            {price < oldPrice && <del>{oldPrice.toLocaleString('fa-IR')}</del>}
            {price.toLocaleString('fa-IR')} تومان
          </span>
        </span>
      </Link>
      {soldOut ? <small>ناموجود</small> :
        <button type="button" aria-disabled={limit} aria-label={[action, count, product.name].filter(Boolean).join("، ")}
          onClick={() => { if (!limit) add(product.id); }}>
          {limit ? 'حداکثر' : <svg className="icon" aria-hidden="true"><use href="#i-plus" /></svg>}
          <span aria-live="polite">{count}</span>
        </button>}
    </li>
  );
}

export default function SearchBox({ path, categoryId, productCount, query, onSearch }: SearchBoxProps) {
  const catalog = useCatalog();
  const filters = useSearch({ strict: false });
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(false);
  const [draft, setDraft] = useState('');
  const inline = path === '/' || path.startsWith('/plp/');
  const text = inline ? query : draft;
  const remember = useSearchHistory(state => state.remember);
  const open = active;
  const browsing = !text.trim();
  const ready = catalog.status === 'success' || catalog.status === 'empty';
  const selection = open && !browsing && ready ? selectionView(catalog.data, categoryId, text) : null;
  const results = selection ? catalogResults(selection.items, inline ? filters : {}) : [];

  const suggestions = open && browsing && ready
    ? catalogResults(categoryId === null ? [...catalog.data.items.values()] :
      selectionView(catalog.data, categoryId, '').items, inline ? filters : {})
      .filter(item => !item.soldOut).slice(0, 4).map(item => item.product.name)
    : [];

  function submit(term: string) {
    if (!term.trim()) return;
    remember(term);
    setActive(false);
    if (!inline || term !== query) onSearch(term);
    document.getElementById('main')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    if (!active) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !form.current?.contains(event.target)) setActive(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [active]);

  useEffect(() => {
    function focusSearch(event: globalThis.KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.code !== 'KeyK' || event.altKey || event.shiftKey) return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      input.current?.focus();
      input.current?.select();
      setActive(true);
    }
    document.addEventListener('keydown', focusSearch);
    return () => document.removeEventListener('keydown', focusSearch);
  }, []);

  function handleKeys(event: KeyboardEvent<HTMLFormElement>) {
    if (event.nativeEvent.isComposing || !open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      input.current?.focus();
      setActive(false);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const links = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a, [data-term]'));
      const index = links.findIndex(link => link === document.activeElement);
      const next = index + (event.key === 'ArrowDown' ? 1 : -1);
      (links[next] ?? input.current)?.focus();
    }
  }

  return (
    <form className="search" role="search" ref={form} onKeyDown={handleKeys}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setActive(false);
      }}
      onSubmit={event => {
        event.preventDefault();
        submit(text);
      }}>
      <label className="sr-only" htmlFor="q">جستجوی کالا</label>
      <span className="search-ico" aria-hidden="true"><svg className="icon"><use href="#i-search" /></svg></span>
      <kbd dir="ltr" aria-hidden="true">Ctrl K</kbd>
      <input aria-keyshortcuts="Control+k Meta+k" id="q" name="q" type="search" value={text} ref={input}
        onFocus={() => setActive(true)} onClick={() => setActive(true)}
        onChange={event => {
          setActive(true);
          if (inline) onSearch(event.target.value);
          else setDraft(event.target.value);
        }}
        placeholder={productCount ? `جستجو بین ${productCount.toLocaleString('fa-IR')} کالا…` : 'جستجو…'}
        autoComplete="off" aria-controls={open ? 'suggestions' : 'main'} />
      {open && <section id="suggestions" className="suggestions" aria-label="پیشنهادهای جستجو">
        {browsing ? <SearchHistory suggestions={suggestions} choose={submit} focus={() => input.current?.focus()} /> : <>
        <p role="status">{!ready ? catalog.status === 'error' ? 'دریافت کالاها ممکن نشد.' : 'در حال جستجو…'
          : results.length ? `${results.length.toLocaleString('fa-IR')} کالا پیدا شد` : 'کالایی پیدا نشد. عبارت یا فیلترها را تغییر دهید.'}</p>
        {selection?.correction && results.length > 0 &&
          <button type="button" className="suggested-query" data-term onClick={() => submit(selection.correction ?? text)}>
            منظورتان «{selection.correction}» بود؟
          </button>}
        {results.length > 0 && <>
          <ul>{results.slice(0, 5).map(item =>
            <Suggestion key={item.product.id} item={item} close={() => { remember(text); setActive(false); }} />)}</ul>
          <button type="submit" className="all-results">مشاهده همه نتایج ←</button>
        </>}
        </>}
      </section>}
    </form>
  );
}
