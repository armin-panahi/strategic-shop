import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearch } from '@tanstack/react-router';
import { catalogResults, parseFilters, type Filters } from '../catalog/sort-products';
import { searchKey } from '../features/products/search-key';
import { selectionView } from '../features/products/selection';
import { useCatalog } from '../hooks/useCatalog';
import type { Category, ProductItem, ShopModel } from '../types';
import './Filters.css';

type Props = { items: readonly ProductItem[]; category: Category | undefined };
type EditorProps = Props & {
  model: ShopModel;
  initial: Filters;
  query: string;
  close: () => void;
  apply: (next: Filters, global: boolean) => void;
};

const fa = (value: number) => value.toLocaleString('fa-IR');

function FilterEditor({ model, items, category, query, initial, apply, close }: EditorProps) {
  const panel = useRef<HTMLDialogElement>(null);
  const ceiling = [...model.items.values()].reduce((highest, item) => Math.max(highest, item.price), 1);
  const [low, setLow] = useState(initial.minPrice ? fa(initial.minPrice) : '');
  const [high, setHigh] = useState(initial.maxPrice === undefined ? '' : fa(initial.maxPrice));
  const [groups, setGroups] = useState(initial.groups ?? (category ? [category.id] : []));
  const [discount, setDiscount] = useState(initial.discount ?? 0);
  const [available, setAvailable] = useState(Boolean(initial.available));
  const [sale, setSale] = useState(Boolean(initial.sale));
  const min = Number(searchKey(low).replace(/[,٬]/g, ''));
  const max = high ? Number(searchKey(high).replace(/[,٬]/g, '')) : ceiling;
  const error = discount > 100 ? 'درصد تخفیف باید بین صفر و صد باشد.'
    : !Number.isSafeInteger(min) || !Number.isSafeInteger(max) ? 'مبلغ معتبر وارد کنید.'
    : min > max ? 'حداقل قیمت باید کمتر از حداکثر یا برابر آن باشد.' : '';
  const sliderMax = Math.max(ceiling, Number.isSafeInteger(max) ? max : 0, Number.isSafeInteger(min) ? min : 0);
  const step = sliderMax % 1000 === 0 && min % 1000 === 0 && max % 1000 === 0 ? 1000 : 1;
  const global = Boolean(category && (groups.length !== 1 || groups[0] !== category.id));
  const source = global ? query ? selectionView(model, null, query).items : [...model.items.values()] : items;
  const next = parseFilters({ minPrice: min, maxPrice: high ? max : undefined, groups: category && !global ? [] : groups,
    available, sale: !discount && sale, discount });
  const count = catalogResults(source, next).length;

  useEffect(() => {
    const dialog = panel.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function reset() {
    setLow('');
    setHigh('');
    setGroups(category ? [category.id] : []);
    setDiscount(0);
    setAvailable(false);
    setSale(false);
  }

  return (
    <dialog ref={panel} className="filter-panel" aria-labelledby="filter-title" onCancel={close}>
      <form onSubmit={event => { event.preventDefault(); if (!error) apply(next, global); }}>
        <header><h2 id="filter-title">فیلتر کالاها</h2>
          <button type="button" aria-label="بستن فیلترها" onClick={close}>×</button>
        </header>
        <div className="filter-scroll">
          <fieldset>
            <legend>محدوده قیمت <small>تومان</small></legend>
            <div className="price-fields">
              {(['حداقل', 'حداکثر'] as const).map((label, index) =>
                <label key={label}>{label}
                  <input inputMode="numeric" placeholder={fa(index ? ceiling : 0)} value={index ? high : low}
                    aria-invalid={Boolean(error)} aria-describedby={error ? 'price-error' : undefined}
                    onChange={event => {
                      const value = event.target.value.replace(/[,٬\s]/g, '');
                      if (/^[0-9۰-۹٠-٩]*$/.test(value)) (index ? setHigh : setLow)(value);
                    }} />
                </label>)}
            </div>
            {error && <p role="alert" id="price-error">{error}</p>}
            <div className="price-track" dir="ltr">
              <span style={{ left: Math.min(min / sliderMax * 100, 100) + '%', right: Math.max(0, 100 - max / sliderMax * 100) + '%' }} />
              <input type="range" step={step} min="0" max={sliderMax} value={Math.min(min, sliderMax)} aria-label="حداقل قیمت"
                aria-valuetext={fa(min) + ' تومان'} onChange={event => setLow(fa(Math.min(event.target.valueAsNumber, max)))} />
              <input type="range" step={step} min="0" max={sliderMax} value={Math.min(max, sliderMax)} aria-label="حداکثر قیمت"
                aria-valuetext={fa(max) + ' تومان'} style={{ zIndex: min === max && min > sliderMax / 2 ? 0 : 2 }}
                onChange={event => setHigh(event.target.valueAsNumber === ceiling && min <= ceiling ? '' : fa(Math.max(event.target.valueAsNumber, min)))} />
            </div>
          </fieldset>
          <fieldset className="filter-options">
            <legend>دسته‌بندی</legend>
            {model.categories.map(group =>
              <label key={group.id}><input type="checkbox" checked={groups.includes(group.id)}
                onChange={event => setGroups(event.target.checked ? [...groups, group.id] : groups.filter(id => id !== group.id))} />
                {group.name}</label>)}
          </fieldset>
          <fieldset className="filter-options">
            <legend>موجودی و تخفیف</legend>
            <label><input type="checkbox" checked={available} onChange={event => setAvailable(event.target.checked)} />فقط موجود</label>
            <label><input type="checkbox" checked={sale || discount > 0}
              onChange={event => { setSale(event.target.checked); setDiscount(0); }} />تخفیف‌دار</label>
            <label className="discount-field">حداقل تخفیف
              <input type="text" maxLength={3} value={discount || ''} placeholder="۰" inputMode="numeric"
                onChange={event => {
                  const value = searchKey(event.target.value);
                  if (/^\d*$/.test(value)) setDiscount(Number(value));
                }} /> درصد
            </label>
          </fieldset>
        </div>
        <footer>
          <button type="button" onClick={reset}>بازنشانی</button>
          <button type="submit" aria-live="polite" className="btn btn--green" disabled={Boolean(error)}>{error ? 'اصلاح فیلترها' : 'نمایش ' + fa(count) + ' کالا'}</button>
        </footer>
      </form>
    </dialog>
  );
}

export default function Filters({ items, category }: Props) {
  const state = useCatalog();
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  const root = useLocation({ select: location => location.pathname === '/' });
  const [editing, setEditing] = useState(false);
  if (state.status !== 'success' && state.status !== 'empty') return null;
  const current = parseFilters(search);
  function apply(next: Filters, global = false) {
    setEditing(false);
    const common = { ...(search.q ? { q: search.q } : {}), ...(search.sort ? { sort: search.sort } : {}) };
    if (global) void navigate({ to: '/', search: { ...common, all: true, ...next } });
    else void navigate({ to: '.', resetScroll: false, search: {
      ...common, ...(search.category ? { category: search.category } : {}), ...(search.all || (root && !search.q && !search.category) ? { all: true } : {}), ...next,
    } });
  }
  const chips: { name: string; clear: () => void }[] = [];
  function chip(key: keyof Filters, name: string) {
    chips.push({ name, clear: () => {
      const next = { ...current };
      delete next[key];
      apply(next);
    } });
  }
  if (current.minPrice) chip('minPrice', 'از ' + fa(current.minPrice) + ' تومان');
  if (current.maxPrice !== undefined) chip('maxPrice', 'تا ' + fa(current.maxPrice) + ' تومان');
  if (current.discount) chip('discount', 'حداقل ' + fa(current.discount) + '٪ تخفیف');
  if (current.sale) chip('sale', 'تخفیف‌دار');
  if (current.available) chip('available', 'فقط موجود');
  for (const id of current.groups ?? []) {
    chips.push({ name: state.data.categoryById.get(id)?.name ?? fa(id),
      clear: () => apply({ ...current, groups: current.groups?.filter(group => group !== id) ?? [] }) });
  }
  return (
    <div className="filter-bar">
      <button className="open-filters" type="button" aria-haspopup="dialog" onClick={() => setEditing(true)}>
        <svg className="icon" aria-hidden="true"><path d="M3 7h5m4 0h9M3 17h9m4 0h5"/><circle cx="10" cy="7" r="2"/><circle cx="14" cy="17" r="2"/></svg>
        فیلترها {chips.length > 0 && fa(chips.length)}
      </button>
      {chips.map(({ name, clear }) => <button key={name} type="button" onClick={clear} aria-label={'حذف ' + name}>{name} ×</button>)}
      {chips.length > 0 && <button className="clear-filters" type="button" onClick={() => apply({})}>حذف همه فیلترها</button>}
      {editing && <FilterEditor model={state.data} items={items} initial={current} category={category}
        query={search.q ?? ''} apply={apply} close={() => setEditing(false)} />}
    </div>
  );
}
