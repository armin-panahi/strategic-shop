import { useRecent } from '../../hooks/useRecent';
import { FavoriteButton } from '../Favorites';
import { useEffect, useRef } from 'react';
import { Link, useParams } from '@tanstack/react-router';
import { useCatalog } from '../../hooks/useCatalog';
import { useCartStore } from '../../hooks/useCartStore';
import { qtyOf } from '../../features/cart/cart';
import type { ProductItem } from '../../types';
import CategoryLink from '../CategoryLink';
import QuantityControl from '../QuantityControl';
import ProductGrid from '../ProductGrid';
import LoadStatus from '../LoadStatus';
import './ProductPage.css';

function ProductPhoto({ item }: { item: ProductItem }) {
  const viewer = useRef<HTMLDialogElement>(null);
  if (!item.art) return <div className="detail-photo" aria-hidden="true">{item.product.emoji || '🛍️'}</div>;
  const src = `./assets/images/products/${item.art}.webp`;
  return (
    <>
      <button className="detail-photo" type="button" aria-haspopup="dialog"
        aria-label={`بزرگ‌نمایی تصویر ${item.product.name}`} onClick={() => viewer.current?.showModal()}>
        <img src={src} alt={item.product.name} fetchPriority="high" />
        <span><svg className="icon" aria-hidden="true"><use href="#i-search" /></svg> بزرگ‌نمایی</span>
      </button>
      <dialog className="detail-viewer" ref={viewer} aria-label={item.product.name}>
        <img src={src} alt={item.product.name} />
        <form method="dialog"><button className="btn btn--green">بستن تصویر</button></form>
      </dialog>
    </>
  );
}

function Purchase({ item }: { item: ProductItem }) {
  const add = useCartStore(s => s.add);
  const quantity = useCartStore(s => qtyOf(s.lines, item.product.id));
  return (
    <div className="detail-buy">
      <div aria-live="polite">
        {item.percent > 0 && <div className="detail-discount">
          <del>{item.oldPrice.toLocaleString('fa-IR')}</del>
          <b>{item.percent.toLocaleString('fa-IR')}٪ تخفیف</b>
        </div>}
        <strong>{item.price.toLocaleString('fa-IR')}</strong> تومان
      </div>
      {quantity > 0 ? <QuantityControl item={item} /> :
        <button className="btn btn--green" type="button" onClick={() => add(item.product.id)}>
          <svg className="icon" aria-hidden="true"><use href="#i-cart" /></svg>افزودن به سبد
        </button>}
    </div>
  );
}

export default function ProductPage() {
  const { productId } = useParams({ from: '/product/$productId' });
  const state = useCatalog();
  const visit = useRecent(s => s.visit);
  const item = state.status === 'success' || state.status === 'empty'
    ? state.data.items.get(Number(productId)) : undefined;
  useEffect(() => {
    if (item) visit(item.product.id);
  }, [item, visit]);
  if (state.status === 'loading' || state.status === 'error') {
    return <LoadStatus state={state} onRetry={state.retry}>{null}</LoadStatus>;
  }
  const model = state.data;
  if (!item) return (
    <section className="bonus-page">
      <h1>محصول پیدا نشد</h1>
      <Link className="back-btn" to="/" search={{}}>بازگشت به صفحه اصلی</Link>
    </section>
  );
  const { product, soldOut, stock } = item;
  const category = model.categoryById.get(product.categoryId);
  const related = (model.itemsByCategory.get(product.categoryId) ?? [])
    .filter(other => other.product.id !== product.id && !other.soldOut)
    .slice(0, 4);
  return (
    <div className="detail" key={product.id}>
      <nav className="detail-path" aria-label="مسیر صفحه">
        <Link to="/" search={{}}>خانه</Link>
        {category && <CategoryLink category={category} active={false}>{category.name}</CategoryLink>}
        <span aria-current="page">{product.name}</span>
      </nav>
      <article className="detail-main">
        <ProductPhoto item={item} />
        <div className="detail-info">
          <FavoriteButton product={product} />
          <span className="detail-status" data-out={soldOut}>
            {soldOut ? 'فعلاً ناموجود' : stock <= 3 ? `فقط ${stock.toLocaleString('fa-IR')} عدد باقی مانده` : 'موجود در فروشگاه'}
          </span>
          <h1>{product.name}</h1>
          <dl>
            <div><dt>واحد فروش</dt><dd>{product.unit}</dd></div>
            {product.tags.length > 0 && <div><dt>ویژگی‌ها</dt><dd>{product.tags.join('، ')}</dd></div>}
            <div><dt>کد کالا</dt><dd>{String(product.id)}</dd></div>
          </dl>
          {soldOut ? <p>این کالا در حال حاضر قابل سفارش نیست.</p> : <Purchase item={item} />}
        </div>
      </article>
      {related.length > 0 && <section className="detail-related" aria-labelledby="related-title">
        <div className="sec-head">
          <h2 id="related-title">{soldOut ? 'جایگزین‌های موجود' : 'کالاهای هم‌دسته'}</h2>
          {category && <CategoryLink category={category} active={false}>مشاهده همه ←</CategoryLink>}
        </div>
        <ul className="grid"><ProductGrid items={related} /></ul>
      </section>}
    </div>
  );
}
