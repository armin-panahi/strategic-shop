import { useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { useCatalog } from '../../hooks/useCatalog';
import { useRecent, useRecentItems } from '../../hooks/useRecent';
import type { ShopModel } from '../../types';
import LoadStatus from '../LoadStatus';
import ProductCard from '../ProductCard';
import './RecentPage.css';

function History({ model }: { model: ShopModel }) {
  const items = useRecentItems(model);
  const { ids, remove, clear, temporary } = useRecent();
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section className="recent-page" aria-labelledby="recent-title">
      <div className="recent-heading">
        <h1 id="recent-title">بازدیدهای اخیر</h1>
        {ids.length > 0 && <button type="button" onClick={() => dialog.current?.showModal()}>
          <svg className="icon" aria-hidden="true"><use href="#i-trash" /></svg>پاک کردن همه
        </button>}
      </div>
      {temporary && <p role="status">ذخیره در مرورگر ممکن نشد. تغییرات موقتی هستند.</p>}
      {items.length ? <>
        <p aria-live="polite">{items.length.toLocaleString('fa-IR')} کالا · تازه‌ترین بازدیدها در ابتدا</p>
        <ul className="grid">
          {items.map(item => <ProductCard key={item.product.id} item={item} catalog onForget={remove} />)}
        </ul>
      </> : <div className="recent-empty">
        <svg className="icon" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 6v6l4 2" /></svg>
        <h2>تاریخچه بازدید خالی است</h2>
        <p>با باز کردن صفحه هر کالا، آن را اینجا می‌بینید.</p>
        <Link className="btn btn--green" to="/" search={{ all: true }}>مشاهده همه کالاها</Link>
      </div>}
      <dialog className="recent-confirm" ref={dialog} aria-labelledby="clear-title">
        <h2 id="clear-title">تاریخچه بازدید پاک شود؟</h2>
        <p>سبد خرید و علاقه‌مندی‌ها تغییری نمی‌کنند.</p>
        <form method="dialog">
          <button type="submit" className="btn btn--outline">انصراف</button>
          <button type="submit" className="btn" onClick={clear}>پاک کردن همه</button>
        </form>
      </dialog>
    </section>
  );
}

export default function RecentPage() {
  const state = useCatalog();
  if (state.status === 'loading' || state.status === 'error') {
    return <LoadStatus state={state} onRetry={state.retry}>{null}</LoadStatus>;
  }
  return <History model={state.data} />;
}
