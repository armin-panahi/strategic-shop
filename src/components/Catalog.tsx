import { parseSort, sortLabels, catalogResults } from '../catalog/sort-products';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import type { Category, ProductItem } from '../types';
import ProductGrid from './ProductGrid';

type CatalogProps = { correction: string | null; title: string; category?: Category | undefined; items: readonly ProductItem[] };

export default function Catalog({ correction, title, category, items }: CatalogProps) {
  const filters = useSearch({ strict: false });
  const { sort = 'default', available, sale } = filters;
  const navigate = useNavigate();
  const results = catalogResults(items, filters);
  function update(options: { q?: string; sort?: typeof sort; available?: boolean; sale?: boolean }) {
    void navigate({ to: '.', search: prev => ({ ...prev, ...options }), resetScroll: false });
  }
  return (
    <>
      <div className="back-bar">
        <Link className="back-btn" to="/" search={{}}><svg className="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg>بازگشت به صفحه اصلی</Link>
      </div>
      <section className="catalog" aria-labelledby="catalog-t">
        <div className="sec-head">
          <h1 id="catalog-t" className="catalog__title">
            {category && <span className="cat__icon cat__icon--head" aria-hidden="true">{category.emoji}</span>}
            {title}
          </h1>
          <p className="catalog__count" aria-live="polite">{results.length.toLocaleString('fa-IR')} کالا</p>
        </div>
        {correction && <p className="search-correction">
          نتایج نزدیک برای <button type="button" onClick={() => update({ q: correction })}>«{correction}»</button>
        </p>}
        <div className="catalog-tools">
          <label>مرتب‌سازی
            <select value={sort} onChange={event => update({ sort: parseSort(event.target.value) })}>
              {Object.entries(sortLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
            </select>
          </label>
          <label><input type="checkbox" checked={Boolean(available)} onChange={() => update({ available: !available })} />فقط موجود</label>
          <label><input type="checkbox" checked={Boolean(sale)} onChange={() => update({ sale: !sale })} />تخفیف‌دار</label>
        </div>
        {results.length ? <ul className="grid"><ProductGrid items={results} catalog /></ul> :
          <div className="state">
            {items.length ? <>
              <p>کالایی با این فیلترها پیدا نشد.</p>
              <button type="button" className="btn btn--green" onClick={() => update({ available: false, sale: false })}>حذف فیلترها</button>
            </> : <p>کالایی پیدا نشد. عبارت دیگری را جست‌وجو کنید.</p>}
          </div>}
      </section>
    </>
  );
}
