# Design

## Context

See proposal.md for the motivation. The current state:
- The repo is `maximiliancw/atermynal` on GitHub. It has no `.github/` directory, and the default branch is `main`.
- Local checks are prek hooks in `.pre-commit-config.yaml`: builtin hygiene hooks, `openspec validate --all --strict`, and `npm test` (`node --test`, with happy-dom as the only dev dependency).
- The examples, `example.html` and `example-linedata.html`, sit at the repo root and load `atermynal.js` and `atermynal.css` by relative path.
- `package.json` is `private: true` at version 0.1.0.

## Goals / Non-Goals

**Goals:**
- CI runs exactly the local hooks, so there is one source of truth for checks.
- One merge of the release PR produces the tag, the GitHub release, the changelog and the npm version.
- The docs demo always runs the library from the same commit.

**Non-Goals:**
- A minified or bundled build. The library stays two source files.
- A Node version matrix. The library targets browsers, and Node only runs the tests.
- Versioned docs (one site per release). The site tracks `main`.

## Decisions

### CI runs prek, not a copy of the hooks
A single job on `ubuntu-latest` runs `actions/setup-node` (Node 24 LTS, npm cache), and `npm ci`, which also installs `@fission-ai/openspec` (a pinned devDependency that the hook calls with `npx --no-install`). It then runs `j178/prek-action` pinned to an exact version, since v3 publishes no floating tags. Triggers are push to `main` and `pull_request`.
- **Why:** any hook added later runs in CI without touching the workflow.
- **Alternative:** separate `npm test` and `openspec validate` steps. Rejected because they would drift from the hooks.
- OpenSpec needs Node ≥ 22.20, which Node 24 satisfies.

### Release and publish live in one workflow
`release.yml` runs on push to `main`, using `googleapis/release-please-action@v5` with `release-please-config.json` and `.release-please-manifest.json`. The config sets release-type `node`, `bump-minor-pre-major: true` and a `CHANGELOG.md` path.
- A second job, `needs: release`, is gated on `release_created`. It checks out the tag, runs `npm ci`, `npm test` and `npm publish`.
- That job has `permissions: id-token: write, contents: read`.
- **Why one workflow:** a tag pushed with `GITHUB_TOKEN` does not trigger other workflows, so a separate "on tag" workflow would never fire unless we used a PAT.
- **Alternative:** commitizen run locally plus a tag-triggered publish. Rejected: it is manual, and it would need a PAT or a human push for the trigger.
- **Manifest config, not action inputs:** the config file is the documented place for `bump-minor-pre-major`.

### npm trusted publishing, no token
The publish uses OIDC trusted publishing: npm ≥ 11.5.1 and Node ≥ 22.14, with provenance generated automatically.
- The trusted publisher (repo `maximiliancw/atermynal`, workflow `release.yml`) is configured on npmjs.com by the owner. npm allows the first publish of a new package this way, but the new configuration must publish successfully within 2 days.
- **Why:** there is no long-lived secret in the repo, and the provenance links each version to its commit.
- **Alternative:** an `NPM_TOKEN` secret. Rejected because it is a long-lived credential.
- Setup steps: `setup-node` with `registry-url: https://registry.npmjs.org`, and upgrade npm (`npm i -g npm@latest`) if the bundled npm is older than 11.5.1.

### Package surface via `files`
`package.json` gets the following:
- `files: ["atermynal.js", "atermynal.css", "CHANGELOG.md"]`. npm always adds `README.md`, `LICENSE` and `package.json`.
- `main: "atermynal.js"`, `style: "atermynal.css"`.
- `repository`, `homepage` (the Pages URL), `bugs` and `keywords`.
- `private` is removed.
- A test asserts the result of `npm pack --dry-run --json`, which turns the spec's "only shipped files" into a check.

### Docs: Zensical in `docs/`, demo copied in after the build
`zensical.toml` sits at the root, and the pages are Markdown in `docs/`. They cover: home with the credit, install, usage (attributes and line data), line types, settings, theming, and demo.
- `docs.yml` follows Zensical's official Pages workflow: `configure-pages`, `checkout`, `setup-python`, `pip install zensical==<pinned>`, `zensical build --clean`, `upload-pages-artifact`, `deploy-pages`. It runs on push to `main`.
- `docs/demo/` holds symlinks to `atermynal.js`, `atermynal.css` and `example*.html`. Zensical copies their targets into `site/demo/` (checked with 0.1.6), and the demo page embeds the examples with an `<iframe>` that resizes to its content.
- **Why symlinks:** the demo uses the same commit's files with no duplicate copy, and it works in local builds too, not only in CI. The iframe also keeps atermynal's CSS isolated from the theme's.
- **Alternative:** load the library into Zensical pages through `extra_javascript`. Rejected because of theme CSS clashes and the asset-handling uncertainty.
- Python appears only in `docs.yml`. A `site/` entry goes into `.gitignore`.

### Attribution
`LICENSE` keeps "Copyright (C) 2017 Ines Montani" and adds "Copyright (C) 2026 Maximilian Wolf". The README gets one line, "Originally based on termynal.js by Ines Montani", with a link, and the docs home has the same line.

## Risks / Trade-offs

- **Zensical is still in beta** (0.x). → Pin its version, and keep the docs plain Markdown so a switch to MkDocs/Material stays cheap.
- **The trusted publisher must publish within 2 days of configuration.** → Configure it only when the first release PR is ready to merge.
- **Release PRs opened by `GITHUB_TOKEN` don't trigger CI.** → Accept this: the release PR only changes the version and changelog, and every content commit was already checked on its own PR or push. If it becomes a problem, switch to a GitHub App token.
- **Pinned action and tool versions go stale.** → Add Dependabot for `github-actions` and `npm`: a few lines of config, no code.

## Migration Plan

1. Merge `feat/agent-tui-renderer`, including the archive of that change, to `main`. This change lands after it.
2. Owner steps:
   - Leave the fork network.
   - In Settings → Pages, set the source to "GitHub Actions".
   - In repo settings, allow Actions to create PRs (required by release-please).
3. Merge this change. CI and the docs run, and release-please opens the first release PR.
4. Owner configures the npm trusted publisher, then merges the release PR. The workflow publishes the first version.

Rollback: delete or disable the workflows. A bad npm version is deprecated with `npm deprecate`, not unpublished.
