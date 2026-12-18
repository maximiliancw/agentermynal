# Tasks

## 1. Tabs and source capture

- [x] 1.1 Test: in a new `test/example-tabs.test.js` (happy-dom), load `example.html`'s body with the helper and the widgets started, and assert each session's Read tab is selected, its rendering visible and its Raw panel hidden. Verify: `npm test` fails before 1.2.
- [x] 1.2 Add `example-tabs.js`: tablist with Read/Raw buttons per widget, `hidden` panels, `aria-selected`, injected styles. Verify: 1.1 passes.
- [x] 1.3 Test: Raw on `example.html`'s main session holds the session element's `data-aterm-*` markup and the `<script ... data-aterm-sessions>` tag, without the `data-example-raw` marker, as text only (no child elements in the panel). Verify: fails before 1.4.
- [x] 1.4 Implement capture: snapshot `[data-example-raw]` elements when the helper runs and the rest on the first tab click, dedent, join, set via `textContent`; mark the elements in `example.html` and load the helper before `agentermynal.js`. Verify: 1.3 passes.
- [x] 1.5 Test: Raw on `example-linedata.html` holds the script with `new Agentermynal` and `lineData`. Verify: fails before 1.6.
- [x] 1.6 Mark the session and script in `example-linedata.html` and load the helper. Verify: 1.5 passes.
- [x] 1.7 Test: selecting Raw then Read shows the rendering again and hides Raw, and `aria-selected` follows. Verify: fails before 1.8.
- [x] 1.8 Implement tab switching in the helper. Verify: 1.7 passes.

## 2. Docs demo and spec

- [x] 2.1 Add the `docs/demo/example-tabs.js` symlink. Verify: the docs demo symlink test in `test/package.test.js` passes and the packed-tarball test still lists only the shipped files.
- [x] 2.2 Mention the tabs in `docs/demo.md`. Verify: `prek run --all-files` passes.
- [x] 2.3 Check both examples and the docs demo pages in a browser: tabs switch, Raw matches the page source, the animation still runs. Verify: browser check notes in the PR.
