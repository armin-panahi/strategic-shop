import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => server.close());
const load = path => server.ssrLoadModule('/src/' + path + '.ts');
const { changeCart, reconcileCart, cartView } = await load('features/cart/cart');
const { deliveryTotals } = await load('features/cart/cart-totals');
const { sortProducts, parseSort } = await load('catalog/sort-products');
const { searchKey } = await load('features/products/search-key');
const { visibleProducts, searchProducts } = await load('features/products/search');
const { recordVisit } = await load('features/products/recent');
const { readFavorites } = await load('storage/favorites');

const { rememberSearch, frequentSearches, historyLimit } = await load('features/products/search-history');
const milk = { product: { id: 1, name: 'شیر', price: 38000 }, price: 32300, stock: 2, percent: 15, soldOut: false };
const items = new Map([[1, milk]]);
const lines = [{ productId: 1, quantity: 2 }];

test('favorites preserve order and reject duplicate or invalid IDs', () => {
  assert.deepEqual(readFavorites('[201,101,201,-1,0,1.5,"202",null,{}]'), [201, 101]);
});
test('favorites start empty for missing, corrupt or incompatible browser data', () => {
  for (const raw of [null, 'not JSON', '{}', 'true']) assert.deepEqual(readFavorites(raw), []);
});

test('adding at stock limit and unknown products', () => {
  assert.deepEqual(changeCart(lines, items, 1, 'add').lines, lines);
  assert.equal(changeCart(lines, items, 99, 'add'), null);
});
test('removing the final unit removes the row', () => {
  const once = changeCart(lines, items, 1, 'remove');
  assert.equal(once.after, 1);
  assert.deepEqual(changeCart(once.lines, items, 1, 'remove').lines, []);
  assert.equal(lines[0].quantity, 2);
});
test('refresh reconciles stock and removes missing items', () => {
  assert.deepEqual(reconcileCart([...lines, { productId: 2, quantity: 1 }], id => id === 1 ? 1 : 0),
    [{ productId: 1, quantity: 1 }]);
});
test('shipping uses the discounted subtotal', () => {
  const view = cartView(lines, items, true);
  assert.equal(view.oldTotal, 76000);
  assert.equal(view.discount, 15);
  assert.deepEqual(deliveryTotals(view.total, 35000, 70000), { shipping: 35000, remaining: 5400, payable: 99600 });
});
for (const [amount, fee] of [[499999, 35000], [500000, 0], [500001, 0]]) {
  test('delivery at ' + amount, () => {
    const bill = deliveryTotals(amount, 35000, 500000);
    assert.equal(bill.shipping, fee);
    assert.equal(bill.payable, amount + fee);
  });
}
test('free delivery never requests extra shopping', () => {
  assert.equal(deliveryTotals(100, 0, 500000).remaining, 0);
});
test('Persian and Arabic spelling, digits and spaces', () => {
  assert.equal(searchKey(' شِير  كم‌چرب ۱۲٣ '), 'شیر کم چرب 123');
});
test('search combines product and category terms', () => {
  const index = [{ name: 'شیر', text: 'شیر', categoryWords: ['لبنیات'], item: milk }];
  assert.deepEqual(visibleProducts(index, 'لبنیات شير'), [milk]);
  assert.deepEqual(visibleProducts(index, 'شیر موز'), []);
});
test('sort keeps unavailable products last without mutating input', () => {
  const unavailable = { ...milk, soldOut: true, price: 1 };
  const cheap = { ...milk, price: 500, percent: 0 };
  const source = [unavailable, milk, cheap];
  assert.deepEqual(sortProducts(source, 'price'), [cheap, milk, unavailable]);
  for (const mode of ['expensive', 'discount', parseSort('invalid')]) {
    assert.deepEqual(sortProducts(source, mode), [milk, cheap, unavailable]);
  }
  assert.equal(source[0], unavailable);
});

test('live results combine availability, sale and price order', async () => {
  const { catalogResults } = await load('catalog/sort-products');
  const cheap = { ...milk, price: 25000 };
  const items = [milk, { ...milk, percent: 0 }, cheap, { ...milk, soldOut: true }];
  assert.deepEqual(catalogResults(items, { available: true, sale: true, sort: 'price' }), [cheap, milk]);
  assert.equal(catalogResults(items, {}).length, 4);
});


test('search history merges spelling variants and keeps newest first', () => {
  const history = ['شير', 'نان', '  شیر  '].reduce(rememberSearch, []);
  assert.deepEqual(history, [{ term: 'شیر', count: 2 }, { term: 'نان', count: 1 }]);
  assert.deepEqual(frequentSearches(history), ['شیر']);
  assert.equal(rememberSearch(history, '   '), history);
  assert.equal(rememberSearch(history, 'ش'.repeat(101)), history);
});
test('frequent searches rank by count then recency without changing history', () => {
  const history = ['نان', 'شیر', 'نان', 'شیر', 'نان', 'سیب', 'سیب', 'موز'].reduce(rememberSearch, []);
  assert.deepEqual(frequentSearches(history), ['نان', 'سیب', 'شیر']);
  assert.equal(history[0].term, 'موز');
});
test('search history evicts the oldest distinct term', () => {
  const history = Array.from({ length: historyLimit + 1 }, (_, i) => String(i)).reduce(rememberSearch, []);
  assert.equal(history.length, historyLimit);
  assert.equal(history.some(entry => entry.term === '0'), false);
});

const groceryIndex = ['شیر کم چرب', 'ماست چکیده', 'پرتقال', 'آب پرتقال', 'نان', 'ران مرغ'].map((name, id) => ({
  name, text: name, item: { product: { id, name } }, categoryWords: id < 2 ? ['لبنیات'] : [],
}));

for (const [input, correction, count] of [
  ['شيرر', 'شیر', 1], ['پرتغال', 'پرتقال', 2], ['ماسست', 'ماست', 1],
  ['شری', 'شیر', 1], ['پرتقل', 'پرتقال', 2], ['لبنیات شیرر', 'لبنیات شیر', 1],
  ['شیر کمچرب', 'شیر کم چرب', 1], ['لبنیاتت ماست', 'لبنیات ماست', 1],
]) {
  test('search correction for ' + input, () => {
    const result = searchProducts(groceryIndex, input);
    assert.equal(result.correction, correction);
    assert.equal(result.items.length, count);
  });
}
test('exact and partial matches take precedence over spelling guesses', () => {
  for (const term of ['نان', 'شیر', 'شی', 'پرتقا']) {
    const result = searchProducts(groceryIndex, term);
    assert.equal(result.correction, null);
    assert.ok(result.items.length);
  }
  assert.equal(visibleProducts(groceryIndex, 'نان').length, 1);
});
test('ambiguous words, numbers and unrelated terms are not guessed', () => {
  const ambiguous = ['ماست', 'ماسک'].map(name => ({ name, text: name, categoryWords: [], item: milk }));
  assert.deepEqual(searchProducts(ambiguous, 'ماسل'), { items: [], correction: null });
  for (const term of ['شیر موز', 'شیر ۹۹', 'zzzz', 'نن', '']) {
    assert.deepEqual(searchProducts(groceryIndex, term), { items: [], correction: null });
  }
});

test('combined price, category and discount filters use final prices and inclusive limits', async () => {
  const { catalogResults } = await load('catalog/sort-products');
  const dairy = { ...milk, product: { ...milk.product, categoryId: 2 } };
  const fruit = { ...dairy, product: { ...milk.product, categoryId: 1 }, price: 50000, percent: 20 };
  const source = [fruit, dairy, { ...fruit, soldOut: true }, { ...dairy, percent: 9 }];
  const filters = { minPrice: 32300, maxPrice: 50000, groups: [1, 2], discount: 15, available: true, sort: 'price' };
  assert.deepEqual(catalogResults(source, filters), [dairy, fruit]);
  assert.deepEqual(catalogResults(source, { ...filters, groups: [2] }), [dairy]);
  assert.deepEqual(catalogResults(source, { ...filters, maxPrice: 32300 }), [dairy]);
  assert.deepEqual(catalogResults(source, { ...filters, maxPrice: 0 }), []);
});

test('filter URL values reject invalid prices and categories', async () => {
  const { parseFilters } = await load('catalog/sort-products');
  assert.deepEqual(parseFilters({ minPrice: -1, maxPrice: 0, groups: [1, 1, -3, '2'], discount: 101 }),
    { maxPrice: 0, groups: [1] });
  assert.deepEqual(parseFilters({ minPrice: 500, maxPrice: 200, discount: 15 }), { minPrice: 500, discount: 15 });
});

test('repeat product visits move to the front without duplicates', () => {
  const before = [2, 1, 3];
  assert.deepEqual(recordVisit(before, 1), [1, 2, 3]);
  assert.deepEqual(before, [2, 1, 3]);
});
test('recent products keep the last twenty distinct visits', () => {
  const ids = Array.from({ length: 25 }, (_, i) => i + 1).reduce(recordVisit, []);
  assert.equal(ids.length, 20);
  assert.equal(ids[0], 25);
  assert.equal(ids.at(-1), 6);
});

test('personalized picks favor similar items, excluding recent, unavailable and cart items', async () => {
  const { recommendations } = await load('features/products/recommendations');
  const catalog = recommendationCatalog();
  const context = { placement: 'home', items: catalog, favorites: [], recent: [], cart: [] };
  assert.deepEqual(recommendations(context), []);
  const picks = recommendations({ ...context, recent: [1], cart: [2] });
  assert.deepEqual(picks.map(p => p.item.product.id), [3, 5]);
  assert.equal(recommendations({ ...context, favorites: [1] })[0].item.product.id, 1);
});

function recommendationCatalog() {
  const names = ['شیر کم چرب', 'شیر پرچرب', 'پنیر', 'ماست', 'بیسکویت', 'میگو'];
  return new Map(names.map((name, i) => [i + 1, {
    product: { id: i + 1, name, categoryId: i < 4 ? 1 : 2, tags: [] },
    price: 50000, percent: 0, stock: i === 3 ? 0 : 2, soldOut: i === 3,
  }]));
}

test('related products prioritize matching names and exclude the current item', async () => {
  const { recommendations } = await load('features/products/recommendations');
  const catalog = recommendationCatalog();
  const picks = recommendations({ placement: 'product', items: catalog, current: catalog.get(1),
    favorites: [], recent: [], cart: [] });
  assert.deepEqual(picks.map(p => p.item.product.id), [2, 3]);
});

test('cart recommends complementary products only until added', async () => {
  const { recommendations } = await load('features/products/recommendations');
  const context = { placement: 'cart', items: recommendationCatalog(), favorites: [], recent: [], cart: [1] };
  assert.deepEqual(recommendations(context).map(p => p.item.product.id), [5]);
  assert.deepEqual(recommendations({ ...context, cart: [1, 5, 2] }), []);
});

test('home retains browsing interests alongside multiple cart pairings', async () => {
  const { recommendations } = await load('features/products/recommendations');
  const catalog = recommendationCatalog();
  for (const [id, name] of [[7, 'موز'], [8, 'شکلات'], [9, 'قهوه']]) {
    catalog.set(id, { ...catalog.get(5), product: { id, name, categoryId: 3, tags: [] }, percent: 30 });
  }
  const picks = recommendations({ placement: 'home', items: catalog, favorites: [], recent: [1], cart: [1] });
  assert.equal(picks.length, 6);
  assert.equal(new Set(picks.map(pick => pick.item.product.id)).size, 6);
  assert.equal(picks.slice(0, 4).filter(pick => pick.paired).length, 2);
});

test('clearing a search keeps active filters visible even with a zero price ceiling', async () => {
  const { showsCatalog, parseFilters } = await load('catalog/sort-products');
  for (const raw of [{ available: true }, { groups: [2] }, { minPrice: 1 }, { maxPrice: 0 }, { sale: true }, { discount: 10 }]) {
    assert.equal(showsCatalog(parseFilters(raw)), true);
  }
  assert.equal(showsCatalog({ sort: 'price' }), true);
  assert.equal(showsCatalog({ sort: 'default' }), false);
  assert.equal(showsCatalog(parseFilters({ discount: -1, groups: [] })), false);
});

test('corrected search, category and final price filters agree on the same item', async () => {
  const { catalogResults, parseFilters } = await load('catalog/sort-products');
  const dairy = { ...milk, product: { ...milk.product, categoryId: 2 } };
  const entry = { item: dairy, name: 'شیر', text: 'شیر', categoryWords: ['لبنیات'] };
  const result = searchProducts([entry], 'شيرر');
  assert.equal(result.correction, 'شیر');
  const filters = parseFilters({ groups: [2], available: true, discount: 15, maxPrice: 32300 });
  assert.deepEqual(catalogResults(result.items, filters), [dairy]);
  assert.deepEqual(catalogResults(result.items, { ...filters, maxPrice: 32299 }), []);
  assert.deepEqual(catalogResults(result.items, { ...filters, groups: [1] }), []);
});

test('corrections do not carry over to a different catalog', () => {
  assert.equal(searchProducts(groceryIndex, 'شیرر').correction, 'شیر');
  assert.equal(searchProducts(groceryIndex.slice(1), 'شیرر').correction, null);
});

test('suggestions respond to cart and recent changes without rewriting favorites', async () => {
  const { recommendations } = await load('features/products/recommendations');
  const context = { placement: 'home', items: recommendationCatalog(), favorites: [1], recent: [], cart: [] };
  const ids = overrides => recommendations({ ...context, ...overrides }).map(pick => pick.item.product.id);
  assert.equal(ids({})[0], 1);
  assert.ok(!ids({ cart: [1] }).includes(1));
  assert.ok(!ids({ recent: [1] }).includes(1));
  assert.equal(ids({})[0], 1);
});

test('retry only temporary catalog failures', async () => {
  const { retryable } = await load('api/http');
  for (const status of [502, 503, 504]) assert.ok(retryable({ kind: 'http', status }));
  for (const status of [400, 403, 404, 429]) assert.equal(retryable({ kind: 'http', status }), false);
  for (const kind of ['shape', 'parse']) assert.equal(retryable({ kind }), false);
});
