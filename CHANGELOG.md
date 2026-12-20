# Changelog

## [Unreleased]

## [1.1.0] - 2026-12-21

A redesigned Persian storefront with smarter search, advanced filters, favorites and personalized recommendations.

### Added

- Search suggestions with product images, prices and quick add, Persian spelling corrections, search history and popular searches.
- Category, availability, discount and price filters with a mobile panel and shareable URLs.
- Favorites, recently viewed products and recommendations on the home, product and cart pages.

### Changed

- Redesigned navigation, banners, category shelves, product pages, the cart and checkout. Added product zoom, delivery fee calculations and a printable order preview.
- Reduced image and font transfer sizes, split route bundles and simplified quantity controls.
- Expanded automated checks and documented setup, container publishing and deployment.

### Fixed

- Synchronized saved shopping data across tabs and corrected filter state.
- Added a robots file, scoped TLS 1.2 to the Vite catalog proxy and checked Vercel secrets before deployment.

## [1.0.2] - 2026-11-27

Restore Persian product-card price digits by reverting the intentional regression.

### Fixed

- Restored Persian digits (`fa-IR`) for current product-card prices in commit `801a0de3`, reverting the intentional English-digit regression introduced by `8a5506a9` and included in 1.0.1.

## [1.0.1] - 2026-11-27

Controlled rollback drill with an intentional English-digit price display regression.

### Added

- GitHub Actions publishing of versioned and latest Docker images to GHCR after checks pass on pushes to main.
- README instructions for local setup and running the published container image, plus a live-shop link and CI badge.
- Recorded comparison of assistant results with and without project instructions in `evals.md`.

### Changed

- Intentionally display current product-card prices with English digits (`en-US`) for the Week 7 bonus rollback exercise, retaining commit `8a5506a9`. Previous prices retain Persian digits; version 1.0.2 restored Persian digits.

## [1.0.0] - 2026-11-22

First release of Armin Supermarket with a Persian RTL storefront, product catalog, shopping cart, Docker build, and Vercel deployment.

### Added

- Responsive Persian RTL storefront for mobile, tablet, and desktop, with Vazirmatn typography, category navigation, product carousels, and special offers.
- API-backed product catalog with response validation, loading and error states, slow-loading feedback, and request retry.
- Live product search, category selection, sale countdown, product detail pages, and sortable product listing pages.
- Shared shopping cart with quantity controls, stock limits, item counts, totals, and local storage persistence.
- Checkout form with required name and address fields and Iranian mobile number validation, including Persian and Arabic digits.
- Theme switching backed by a Zustand store.
- Multi-stage Docker build that serves the production bundle with nginx and proxies catalog requests through `/api/`.
- GitHub Actions checks and Docker build, with Vercel preview deployments for eligible pull requests and production deployments from `main`.
- Project architecture documentation, agent instructions, and a recorded mobile verification of the live shop.

### Changed

- Migrated the storefront from HTML and JavaScript to React and TypeScript with Vite.
- Introduced typed hash routes for home, product listings, product details, and checkout using TanStack Router.
- Separated API validation, catalog loading, cart rules and totals, storage, and page components; shared cart state through Zustand with scoped subscriptions.
- Optimized product images and converted assets to WebP.

### Fixed

- Corrected product image, font, and stylesheet paths.
- Rendered category tile, menu, shelf, and catalog heading icons from API data.
- Aligned carousel types with API validation and tightened DOM element types.

[Unreleased]: https://github.com/armin-panahi/strategic-shop/compare/v1.1.0...main
[1.1.0]: https://github.com/armin-panahi/strategic-shop/releases/tag/v1.1.0
[1.0.2]: https://github.com/armin-panahi/strategic-shop/releases/tag/v1.0.2
[1.0.1]: https://github.com/armin-panahi/strategic-shop/releases/tag/v1.0.1
[1.0.0]: https://github.com/armin-panahi/strategic-shop/releases/tag/v1.0.0
