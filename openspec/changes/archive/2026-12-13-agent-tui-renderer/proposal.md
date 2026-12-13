# Proposal

## Why

Termynal animates shell sessions, but coding and chat agents are now demoed as a prompt → thinking → tool calls → response flow that a shell transcript cannot show. The fork needs a renderer for that flow before transcript adapters can feed it. Today `lineData` values also go through `innerHTML`, which is fine for hand-written demos but unsafe once transcripts (untrusted text) arrive.

## What Changes

- **BREAKING** Rename the library to atermynal: `termynal.js` → `atermynal.js`, `termynal.css` → `atermynal.css`, class `Termynal` → `Atermynal`, container attribute `data-termynal` → `data-atermynal`, script attribute `data-termynal-container` → `data-atermynal-container`. The line attribute prefix stays `data-ty` (still configurable via `prefix`).
- New line types next to `input`, `progress` and plain output:
  - `prompt`: the user's message, typed out behind a prompt marker.
  - `thinking`: a spinner with a label for a set duration, then the thought text, dimmed.
  - `tool`: `Name(args)` with a spinner while running, then an ok/error marker and an optional result below.
  - `response`: the agent's answer, streamed word by word.
- **BREAKING** `lineData` values and attributes are applied as text and attributes, never parsed as HTML. Lines authored in HTML markup keep their markup.
- The window title comes from a `data-ty-title` attribute on the container instead of the hard-coded `bash`.
- The stylesheet becomes a generic agent TUI look, themeable through `--atermynal-*` CSS custom properties scoped to the container.
- Examples become hand-built agent sessions: `example.html` (HTML API) and `example-linedata.html` (JS API). `example2.html` and `example3.html` are removed.
- `termynal.min.js` is removed, as a stale build of the old file.
- A `package.json` with `happy-dom` as the only dev dependency, plus `node --test` tests for the renderer.

Out of scope (later changes): `fromTranscript()` and the `claude-code` and `openai` adapters, the redact hook, and a minified build.

## Capabilities

### New Capabilities
- `session-rendering`: how an atermynal widget turns its lines (agent line types and the legacy terminal types) into a timed animation. Covers initialisation APIs, text-safe rendering, the window title, and theming hooks.

### Modified Capabilities
None. No specs exist yet.

## Impact

- Code: `termynal.js`, `termynal.css` and `termynal.min.js` are replaced by `atermynal.js` and `atermynal.css`. The examples and the README are rewritten.
- API: anyone embedding the old file names, the class name or the container attributes must rename them. `lineData` values containing HTML now render as literal text.
- Tooling: new `package.json` and a `test/` directory. The `termynal.min.js` exclude in `.pre-commit-config.yaml` is removed.
- Runtime dependencies: still none.
