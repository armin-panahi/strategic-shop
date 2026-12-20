import { sortProducts } from '../catalog/sort-products';
import Recommendations from './Recommendations';
import { useRecentItems } from '../hooks/useRecent';
import type { Category, ShopModel } from '../types';
import { homeShelves, shelfElementId } from '../catalog/home-shelves';
import CategoryNav from './CategoryNav';
import CategoryShelf from './CategoryShelf';
import Hero from './Hero';
import OffersShelf from './OffersShelf';
import Promos from './Promos';

type HomeProps = { model: ShopModel; categories: Category[]; categoryId: number | null };

export default function Home({ model, categories, categoryId }: HomeProps) {
  const recent = useRecentItems(model);
  const sections = homeShelves(model);
  const offers = sections.find(shelf => shelf.kind === 'offers');
  const shelves = sections.map((shelf) => shelf.kind === 'offers'
    ? <OffersShelf key={shelf.id} id={shelf.id} title={shelf.title} items={sortProducts(shelf.items, 'discount').slice(0, 12)} total={shelf.items.length} />
    : <CategoryShelf key={shelf.id} id={shelf.id} title={shelf.title} emoji={shelf.emoji} items={sortProducts(shelf.items, 'default').slice(0, 8)} total={shelf.items.length} />);
  return (
    <>
      <Hero model={model} />
      <CategoryNav offersId={offers && shelfElementId(offers.id)} categoryId={categoryId} categories={categories} />
      {shelves.slice(0, 1)}
      <Recommendations model={model} placement="home" />
      <Promos promos={model.home.promos} />
      {recent.length > 0 && <CategoryShelf recent id="recent" title="بازدیدهای اخیر" emoji="🕘"
        items={recent.slice(0, 8)} total={recent.length} />}
      {shelves.slice(1)}
    </>
  );
}
