# Proposal

## Why

The examples and the docs demo show only the animation. A reader who wants to write their own session has to open the page source to see which markup or `lineData` produced it. Showing the definition next to the rendering makes the examples teach the API.

## What Changes

- Each example widget (`example.html`: the main and the themed session; `example-linedata.html`: the session) gets two tabs: **Read**, the animated rendering (selected by default), and **Raw**, the agentermynal definition that produced it.
- Raw shows, as plain text, the session element's markup and the `<script>` that starts it (`example.html`), or the script that passes `lineData` (`example-linedata.html`).
- The Raw text is captured from the page itself before agentermynal.js runs, so it cannot drift from the rendering.
- The docs demo shows the tabs too, because `docs/demo/` links to the root examples.
- No change to `agentermynal.js`, `agentermynal.css` or the npm package. No runtime dependency, no build step.

## Capabilities

### New Capabilities

### Modified Capabilities
- `docs-site`: the live demo shows each session's definition next to its rendering.

## Impact

- `example.html`, `example-linedata.html`: tab markup and a hook for the source capture.
- New `example-tabs.js` (examples only, not shipped), plus a `docs/demo/` symlink to it.
- `test/`: a new suite for the tabs.
- `openspec/specs/docs-site/spec.md`: new requirement.
