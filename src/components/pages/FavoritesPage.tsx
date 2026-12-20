import { Link } from '@tanstack/react-router';
import { useFavorites } from '../../hooks/useFavorites';
import { useCatalog } from '../../hooks/useCatalog';
import { Heart } from '../Favorites';
import ProductGrid from '../ProductGrid';
import LoadStatus from '../LoadStatus';

export default function FavoritesPage() {
  const state = useCatalog();
  const { ids, temporary } = useFavorites();
  if (state.status === 'loading' || state.status === 'error') {
    return <LoadStatus state={state} onRetry={state.retry}>{null}</LoadStatus>;
  }
  const items = ids.flatMap(id => state.data.items.get(id) ?? []);
  return (
    <section className="favorites-page" aria-labelledby="favorites-title">
      <div className="sec-head">
        <h1 id="favorites-title"><Heart /> علاقه‌مندی‌ها</h1>
        <span className="catalog__count" aria-live="polite">{items.length.toLocaleString('fa-IR')} کالا</span>
      </div>
      <Link className="back-btn" to="/recent" search={{}}>بازدیدهای اخیر ←</Link>
      {temporary && <p role="status">ذخیره در مرورگر ممکن نشد. تغییرات فقط تا بارگذاری مجدد صفحه می‌مانند.</p>}
      {items.length > 0 ? <ul className="grid"><ProductGrid items={items} catalog /></ul> :
        <div className="favorites-empty">
          <Heart />
          <h2>هنوز کالایی ذخیره نکرده‌اید</h2>
          <p>روی قلب کنار هر کالا بزنید تا اینجا پیدایش کنید.</p>
          <Link className="btn btn--green" to="/" search={{ all: true }}>مشاهده همه کالاها</Link>
        </div>}
    </section>
  );
}
