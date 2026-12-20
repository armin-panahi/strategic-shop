import { lazy, Suspense } from 'react';
import { showsCatalog } from '../../catalog/sort-products';
import { useSearch } from '@tanstack/react-router';
import { useCatalog } from '../../hooks/useCatalog';
import { selectionView } from '../../features/products/selection';
import Home from '../Home';
import LoadingSkeleton from '../LoadingSkeleton';
import LoadStatus from '../LoadStatus';

const Catalog = lazy(() => import('../Catalog'));

export default function HomePage() {
  const state = useCatalog();
  const search = useSearch({ from: '/' });
  const { q = '', category: slug } = search;
  if (state.status !== 'success' && state.status !== 'empty') {
    return <LoadStatus state={state} onRetry={state.retry}>{null}</LoadStatus>;
  }
  const model = state.data;
  const category = slug ? model.categoryBySlug.get(slug) : undefined;
  if (showsCatalog(search) && !q && !category) {
    return <Suspense fallback={<LoadingSkeleton />}><Catalog correction={null} title="همه کالاها" items={[...model.items.values()]} /></Suspense>;
  }
  if (q || category) {
    const result = selectionView(model, category?.id ?? null, q);
    return <Suspense fallback={<LoadingSkeleton />}><Catalog correction={result.correction} title={result.title} category={category} items={result.items} /></Suspense>;
  }
  return (
    <>
      {state.status === 'empty' && <LoadStatus state={state} onRetry={state.retry}>{null}</LoadStatus>}
      <Home model={model} categories={[...model.categories].sort((a, b) => a.id - b.id)} categoryId={null} />
    </>
  );
}
