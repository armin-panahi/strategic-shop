import { Link, useParams, useSearch } from '@tanstack/react-router';
import { useCatalog } from '../../hooks/useCatalog';
import { homeShelves } from '../../catalog/home-shelves';
import { searchProducts } from '../../features/products/search';
import Catalog from '../Catalog';
import LoadStatus from '../LoadStatus';

export default function PlpPage() {
  const { carouselId } = useParams({ from: '/plp/$carouselId' });
  const { q = '' } = useSearch({ from: '/plp/$carouselId' });
  const state = useCatalog();
  if (state.status !== 'success' && state.status !== 'empty') {
    return <LoadStatus state={state} onRetry={state.retry}>{null}</LoadStatus>;
  }
  const shelf = homeShelves(state.data).find((section) => section.id === carouselId);
  if (!shelf) return (
    <section className="state" aria-labelledby="missing-list-title">
      <h1 className="state__title" id="missing-list-title">این فهرست پیدا نشد</h1>
      <Link className="btn btn--green" to="/" search={{}}>بازگشت به صفحه اصلی</Link>
    </section>
  );
  const ids = new Set(shelf.items.map(item => item.product.id));
  const { items, correction } = q
    ? searchProducts(state.data.searchIndex.filter(entry => ids.has(entry.item.product.id)), q)
    : { items: shelf.items, correction: null };
  const category = shelf.kind === 'category' ? shelf.category : undefined;
  return <Catalog correction={correction} title={shelf.title} category={category} items={items} />;
}
