# Armin Supermarket · سوپرمارکت آرمین

[![CI and deploy](https://github.com/armin-panahi/strategic-shop/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/armin-panahi/strategic-shop/actions/workflows/deploy.yml)
[**Live shop**](https://strategic-shop.vercel.app/) · [راهنمای فارسی](docs/README.fa.md) · [Releases](https://github.com/armin-panahi/strategic-shop/releases) · [Changelog](CHANGELOG.md)

A Persian grocery storefront with a right-to-left layout. Search for **شیر**, narrow the results by price or discount, and add an item directly from a suggestion. The cart checks stock and shows savings and delivery charges before checkout.

**Demo checkout** validates delivery details and generates a printable preview in the browser. It does not submit orders or collect payments. Use sample details.

![Desktop storefront with fresh produce, offers and grocery categories](docs/desktop.png)

## Explore the shop

<img align="right" width="210" src="docs/mobile.png" alt="Persian mobile storefront with search, category shortcuts and bottom navigation">

- **[Catalog](https://strategic-shop.vercel.app/#/?all=true)** — Sort by price or discount. Combine categories, availability, a minimum discount and a price range. Share the filtered URL.
- **Search** — See pictures and prices as you type. Get spelling suggestions, revisit earlier searches or add a product without leaving the results.
- **[Favorites](https://strategic-shop.vercel.app/#/favorites) and [recent products](https://strategic-shop.vercel.app/#/recent)** — Save items, revisit product pages and remove individual visits or clear the history.
- **[Cart](https://strategic-shop.vercel.app/#/cart)** — Adjust quantities, inspect discounts and review related suggestions.
- **Preferences** — Switch between light and dark themes. Shopping history, favorites and the cart use browser storage on the current site. Clearing site data removes those saved choices.

Screenshots show the production build at 1440 × 940 and 390 × 844 with a saved catalog response. Live prices and inventory may differ.

<br clear="right">

## Run locally

Use Node.js 22.12 or newer and npm. Run these commands from the standalone repository.

```sh
git clone https://github.com/armin-panahi/strategic-shop.git
cd strategic-shop
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/) or the URL Vite prints. The default setup needs network access to the catalog. No Vercel credentials are required locally.

| Command | Purpose |
| --- | --- |
| `npm run ci` | Lint, type-check, verify architecture, run tests and build |
| `npm test` | Run the Node.js test suite |
| `npm run build` | Type-check and create `dist/` |
| `npm run preview` | Serve the existing build, normally on [localhost:4173](http://localhost:4173/) |

### Catalog connection

Vite, Vercel and nginx forward `/api/` to `https://gof.zzb.cx/api/`. The shop loads products, stock, categories, offers, shop settings and homepage content in parallel. A failed request can prevent the catalog from opening.

If the retry screen appears, open [products.json](http://localhost:5173/api/products.json) on the same port and inspect all six requests in the browser’s Network panel. A 502 or connection reset points to a problem along the proxy or upstream connection. Vite uses TLS 1.2 for this proxy with certificate verification enabled.

To use another compatible catalog, set `VITE_API_URL` in `.env.local` and restart Vite or rebuild. This value is public in the bundle. See the [API contract](DESIGN.md#api-contract).

### Docker

Run the [published image](https://github.com/users/armin-panahi/packages/container/package/strategic-shop) or build the current checkout. Choose one option at a time.

```sh
docker run --rm --pull=always -p 8080:80 ghcr.io/armin-panahi/strategic-shop:latest
```

```sh
docker build -t strategic-shop .
docker run --rm -p 8080:80 strategic-shop
```

Open [localhost:8080](http://localhost:8080/). Stop the container with Ctrl+C. Registry access may require authentication.

## Architecture and delivery

React and TypeScript render the storefront. TanStack Router handles hash routes, Zustand manages client state, and Vite builds the static site. Start with [the route definitions](src/App.tsx), [catalog loader](src/hooks/useCatalog.ts) or [architecture guide](DESIGN.md).

The [GitHub Actions workflow](.github/workflows/deploy.yml) checks pull requests and pushes to `main`. Docker also builds independently. Eligible same-repository pull requests get Vercel previews. Pushes to `main` publish the container to GHCR and deploy production when configured.

For deployment, set `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` as Actions secrets. Missing all three skips Vercel with a warning. A partial set fails configuration. [Vercel Git deployments](vercel.json) are disabled to avoid duplicate builds.

**Version history** lives in [GitHub Releases](https://github.com/armin-panahi/strategic-shop/releases). The live site tracks successful production deployments from `main` and can include unreleased work. The workflow refreshes both `latest` and the package-version image tag on pushes to `main`. Use a commit or image digest when exact reproducibility matters.

See [Contributing](CONTRIBUTING.md) to report a bug, test a change or open a pull request.
