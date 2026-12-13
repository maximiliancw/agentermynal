# Tasks

## 1. CI

- [x] 1.1 Add `.github/workflows/ci.yml` (push to `main` and `pull_request`). It sets up Node 24 with the npm cache, runs `npm ci`, installs the pinned `@fission-ai/openspec` devDependency with it, and runs `j178/prek-action` pinned to an exact version. Verify: run `prek run --all-files` locally on the same tree and confirm it passes, and validate the workflow syntax with `actionlint` (via `uvx` or podman).
- [x] 1.2 Add `.github/dependabot.yml` covering the `github-actions` and `npm` ecosystems, weekly. Verify: the `check-yaml` hook passes.

## 2. Package surface

- [x] 2.1 Test "Packed tarball lists only shipped files" and "No runtime dependencies": a `node --test` case runs `npm pack --dry-run --json` and asserts the file list is exactly `atermynal.js`, `atermynal.css`, `CHANGELOG.md`, `LICENSE`, `README.md` and `package.json`, and that `dependencies` is empty or absent. Verify: it fails before 2.2.
- [x] 2.2 Update `package.json`: remove `private`, and add `files`, `main`, `style`, `repository`, `homepage`, `bugs` and `keywords`. Add an initial `CHANGELOG.md`. Verify: 2.1 passes.
- [x] 2.3 Test "Attribution in the package": a test asserts that `LICENSE` contains both copyright lines and that `README.md` mentions "termynal.js" and "Ines Montani" with a link to `https://github.com/ines/termynal`. Verify: it fails before 2.4.
- [x] 2.4 Add the maintainer copyright line to `LICENSE` and the line "Originally based on termynal.js by Ines Montani" to `README.md`. Verify: 2.3 passes.

## 3. Release and publish

- [x] 3.1 Add `release-please-config.json` (release-type `node`, `bump-minor-pre-major: true`; the changelog defaults to `CHANGELOG.md`) and `.release-please-manifest.json` (`{".": "0.1.0"}`). These cover the scenarios "Fix commit", "Feature commit" and "Breaking change before 1.0". Verify: the `check-json` hook passes, and the keys match the release-please manifest schema.
- [x] 3.2 Add `.github/workflows/release.yml`. Job `release` runs `googleapis/release-please-action@v5`. Job `publish` has `needs: release` and `if: release_created`, with `id-token: write` and `contents: read`; it checks out the tag, runs setup-node 24 with the registry URL and npm ≥ 11.5.1, then `npm ci`, `npm test` and `npm publish`. This covers "Release PR merged", "Ordinary merge to main" and "Release published to npm". Verify: `actionlint` passes, and no `NPM_TOKEN` or `NODE_AUTH_TOKEN` secret is referenced (`grep`).

## 4. Docs site

- [x] 4.1 Add `zensical.toml` (site name, `site_url` set to the Pages URL, repo URL, nav) and add `site/` to `.gitignore`. Verify: `uvx zensical==<pinned> build --clean` succeeds locally.
- [x] 4.2 Write `docs/` pages: home (with the credit and a link), install (npm and direct download), usage (data attributes and line data), line types (each with an example), settings, theming, and demo (iframes to `demo/example.html` and `demo/example-linedata.html`). Port the content from the README instead of duplicating it, and shorten the README to point to the site. Verify: `zensical build` has no warnings, and the scenarios "Reader looks up a line type" and "Credit on the site" can be checked in `site/`.
- [x] 4.3 Add `.github/workflows/docs.yml` following Zensical's official Pages workflow, with `docs/demo/` symlinking `atermynal.js`, `atermynal.css` and `example*.html` so the build includes them ("Demo matches the source"). Deploy only if the build succeeds ("Broken docs build"). Verify: `actionlint` passes.
- [x] 4.4 Run a local end-to-end check: build, serve `site/` with `python3 -m http.server --bind 127.0.0.1`, then open the demo page in a browser (browser-operator). This covers "Demo animates in the browser". Verify: both sessions animate with no console errors.

## 5. Final checks

- [x] 5.1 Run `prek run --all-files` and `openspec validate --all --strict`. Verify: both pass.

## Workflow follow-up

- Owner steps, before or right after the merge:
  - Leave the fork network (Settings → Danger Zone). Confirm with `gh api repos/maximiliancw/atermynal -q .fork` returning `false`.
  - Set the Pages source to "GitHub Actions".
  - Allow GitHub Actions to create pull requests.
- Once the first release PR is open: configure the npm trusted publisher (`maximiliancw/atermynal`, `release.yml`) on npmjs.com, then merge the release PR within 2 days. Confirm with `npm view atermynal` and its provenance badge.
- Archive this change with `/openspec-archive-change ci-cd-and-docs` as the branch's last commit.
