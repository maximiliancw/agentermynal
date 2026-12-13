# Proposal

## Why

atermynal is now maintained as a standalone project rather than as a fork of the dormant termynal.js, but nothing checks pushes and pull requests, there is no way to install it, and the examples only run from a local checkout. Releases, a published package and a documentation site with a live demo give users a way to find, try and depend on it.

## What Changes

- **CI**: a GitHub Actions workflow runs the same checks as the local hooks (`prek run --all-files`, which includes `npm test` and `openspec validate`) on every push and pull request.
- **Releases**: release-please turns Conventional Commits on `main` into a release PR that maintains `CHANGELOG.md` and the version. Merging it tags `vX.Y.Z` and creates a GitHub release.
- **npm package**: `atermynal` is published to npm when a release is created, using trusted publishing (OIDC) with provenance. `private: true` is dropped, and the package ships only `atermynal.js`, `atermynal.css`, `CHANGELOG.md`, `LICENSE` and `README.md`.
- **Docs site**: a Zensical site in `docs/`, deployed to GitHub Pages from `main`. It covers usage, line types, settings and theming, and embeds the existing examples as a live demo. Python and Zensical are used only in the docs workflow; the library gains no build step and no runtime dependency.
- **Attribution and identity**: `LICENSE` keeps Ines Montani's copyright and adds the maintainer's. README and docs say "Originally based on termynal.js by Ines Montani". The repository leaves the ines/termynal fork network; that is a manual owner step in GitHub settings, with no API.

## Capabilities

### New Capabilities
- `package-distribution`: what the published npm package contains, how versions and releases are produced, and the attribution it carries.
- `docs-site`: the public documentation site, its live demo, and when it is published.

### Modified Capabilities
<!-- None: rendering behaviour does not change. -->

## Impact

- New: `.github/workflows/` (CI, release and publish, docs), `release-please-config.json` and `.release-please-manifest.json`, `CHANGELOG.md`, `docs/`, `zensical.toml`.
- Changed: `package.json` (`private` removed; `files`, `repository` and `publishConfig` added), `LICENSE`, `README.md`, `.gitignore`.
- External: the npm package `atermynal` (the first publish and the trusted-publisher setup are owner steps on npmjs.com), GitHub Pages enabled with Actions as the source, and the repo detached from the fork network.
- No change to `atermynal.js` or `atermynal.css`.
