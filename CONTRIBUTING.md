# Contributing to Armin Supermarket

Start with the [local setup](README.md#run-locally). Create a branch from the latest `main` and keep each pull request focused on one change.

## Report a problem

[Open an issue](https://github.com/armin-panahi/strategic-shop/issues/new) with the route, browser, viewport width, theme, steps to reproduce, expected result and actual result. For catalog failures, include the failing JSON filename and HTTP status. Remove phone numbers, addresses, tokens and cookies from screenshots and logs.

## Check a change

1. Keep network requests in `src/api/http.ts`. Validate responses in `src/api/` and consume the resulting catalog through `useCatalog`.
2. Keep quantity, stock and pricing rules in `src/features/cart/`. Add regression cases to [the test suite](tests/shop.test.mjs).
3. For UI changes, check Persian text and digits, keyboard focus, both themes, and mobile and desktop widths. Try a search, apply a filter, add an item and reload. Use fictional checkout data.
4. Run `npm run ci`. Review `git diff` and `git diff --cached`. Keep credentials, local environment files, generated builds and dependency folders out of the commit.
5. Explain what changed and how you tested it in the pull request. Include screenshots for visual changes. Record user-visible changes under **Unreleased** in [the changelog](CHANGELOG.md).
