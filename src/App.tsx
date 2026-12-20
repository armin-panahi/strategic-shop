import { lazyRouteComponent, createHashHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router';
import { parseFilters, parseSort, type Filters, type PriceSort } from './catalog/sort-products';
import Layout from './components/Layout';
import HomePage from './components/pages/HomePage';
import NotFound from './components/pages/NotFound';

const rootRoute = createRootRoute({
  component: Layout,
  notFoundComponent: NotFound,
  validateSearch: (search: Record<string, unknown>): Filters & { q?: string; sort?: PriceSort; all?: boolean } => ({
    ...(typeof search.q === 'string' && search.q.trim() ? { q: search.q } : {}),
    ...(search.sort ? { sort: parseSort(search.sort) } : {}),
    ...parseFilters(search),
    ...(search.all === true ? { all: true } : {}),
  }),
});
const homeRoute = createRoute({
  getParentRoute: () => rootRoute, path: '/', component: HomePage,
  validateSearch: (search: Record<string, unknown>): { category?: string } =>
    typeof search.category === 'string' && search.category ? { category: search.category } : {},
});
const plpRoute = createRoute({ getParentRoute: () => rootRoute, path: '/plp/$carouselId', component: lazyRouteComponent(() => import('./components/pages/PlpPage')) });
const productRoute = createRoute({ getParentRoute: () => rootRoute, path: '/product/$productId', component: lazyRouteComponent(() => import('./components/pages/ProductPage')) });
const recentRoute = createRoute({
  getParentRoute: () => rootRoute, path: '/recent',
  component: lazyRouteComponent(() => import('./components/pages/RecentPage')),
});
const favoritesRoute = createRoute({
  getParentRoute: () => rootRoute, path: '/favorites',
  component: lazyRouteComponent(() => import('./components/pages/FavoritesPage')),
});
const cartRoute = createRoute({ getParentRoute: () => rootRoute, path: '/cart', component: lazyRouteComponent(() => import('./components/pages/CartPage'), 'CartPage') });
const checkoutRoute = createRoute({ getParentRoute: () => rootRoute, path: '/checkout', component: lazyRouteComponent(() => import('./components/pages/CartPage')) });
const routeTree = rootRoute.addChildren([homeRoute, plpRoute, productRoute, recentRoute, favoritesRoute, cartRoute, checkoutRoute]);
const router = createRouter({ routeTree, history: createHashHistory() });

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}

export default function App() {
  return <RouterProvider router={router} />;
}
