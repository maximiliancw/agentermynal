# Design

## Context

`agentermynal.js` clears each session element synchronously in its constructor, and `example.html` starts its sessions through the `data-aterm-sessions` script attribute. So the session markup exists in the DOM only until that script runs. `docs/demo/` holds symlinks to the root files, and a test requires every entry there to be a symlink that resolves.

## Goals / Non-Goals

**Goals:**
- One small helper, shared by both examples, that adds the tabs and captures the source.
- Raw text identical to what the page author wrote, minus the helper's own marker attribute and common indentation.

**Non-Goals:**
- Syntax highlighting, copy buttons, or tabs in the library itself.
- Any change to `agentermynal.js`, `agentermynal.css` or the npm package contents.

## Decisions

- **Shared `example-tabs.js` over inline code in each page.** One copy of the tab logic and styles; the cost is one more root file and one `docs/demo/` symlink. Not added to `package.json` `files`, so the package is unchanged.
- **Capture from the DOM, not by fetching the page.** `fetch(location.href)` would fail on `file://`, where the examples are opened for manual checks. The helper is loaded with a plain `<script>` after the session elements and before `agentermynal.js`, and snapshots `outerHTML` of every element marked `data-example-raw` at that moment. Elements that are not parsed yet (the starting `<script>` tags after it) are snapshotted when a tab is first clicked, by which time the page is parsed; scripts are not changed by running, so the text is the same. Capturing on click rather than on `DOMContentLoaded` also works where that event fires before the helper runs (happy-dom). `outerHTML` writes empty attributes as `=""`, newlines in attribute values literally and drops line breaks inside a tag, so the helper undoes the first two and the examples keep each tag on one line.
- **Marker attribute names the widget(s).** `data-example-raw="session themed"` puts an element into the Raw panel of each listed widget id, so the shared `<script data-aterm-sessions="#session|#themed">` shows up under both sessions. The marker is removed from the displayed text.
- **Native buttons and `hidden`.** Tabs are `<button role="tab" aria-selected>` in a `role="tablist"`, panels use `role="tabpanel"` and the `hidden` attribute. Raw text goes into a `<pre>` via `textContent`, never `innerHTML`.
- **Styles injected by the helper.** Keeps the tab look in one file; the pages keep their own layout styles. The wrapper takes the widget's `750px; max-width: 100%` from `.aterm`, so the widget is not clipped on narrow pages and Raw is as wide as Read.

## Risks / Trade-offs

- [The helper runs after the session elements but must run before `agentermynal.js`] → the order is part of each page's markup, and the test fails if the Raw panel lacks the session markup.
- [Docs iframes resize to content] → switching tabs changes height; the `ResizeObserver` in `docs/demo.md` now measures `body.scrollHeight`, because `documentElement.scrollHeight` never drops below the frame's height and so could only grow.
