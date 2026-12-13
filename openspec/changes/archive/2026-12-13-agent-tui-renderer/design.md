# Design

## Context

`termynal.js` is a single 197-line class. `start()` walks the lines and branches on `data-ty` (`input` → `type()`, `progress` → `progress()`, anything else is appended as is). Options are read as `options.x || attribute || default`, so a `0` delay falls back to the default. `lineDataToElements()` builds an HTML string, attributes included, and parses it with `innerHTML`. The CSS defines global `:root` colour variables and hard-codes the window title `bash`. There are no tests and no `package.json`. Requirements are in `specs/session-rendering/spec.md`.

## Goals / Non-Goals

**Goals:**
- Keep one plain-JS file and one CSS file, loadable with a `<script>` tag and no build step.
- Make every line type testable in Node without a browser.

**Non-Goals:**
- Markdown, syntax highlighting or ANSI colours in responses and tool results. Text is shown as is.
- Collapsible or interactive lines (expanding a tool result, for example).
- Pixel fidelity with any specific agent.

## Decisions

**Type dispatch stays in `start()`.** The new types become methods next to `type()` and `progress()`: `prompt()` (reuses `type()` with a default marker), `stream()`, `thinking()` and `tool()`. A plugin registry was rejected because there is a single consumer.

**Rendered structure uses child spans with classes.** A `tool` line renders as `<span class="aty-marker" aria-hidden="true">` + `<span class="aty-label">Bash(npm test)</span>` + `<span class="aty-result">…</span>`. `thinking` uses the same parts. Line text is always set with `textContent`. Classes beat extra `data-ty-*` attributes because the attributes are the authoring API, and internal parts should not look like options.

**The spinner is a JS interval.** It cycles braille frames (`⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏`) every 80 ms during the line's `duration`, then clears the interval. CSS `content` keyframes were rejected: they are harder to assert in tests and the frame timing is coupled to the CSS.

**Markers differ in glyph, not only in colour.** Running: spinner. Ok: `✓`. Error: `✗`. Thinking done: `∴`. Colour comes from the theme variables, and the glyph keeps the status readable without colour. A finished tool marker drops `aria-hidden` and gets `role="img"` with `aria-label` `succeeded` or `failed`, so screen readers hear the status. The spinner, `∴` and the cursor stay hidden.

**Option reading uses `??` and a NaN check.** One helper, `_opt(name, fallback)`, returns the option if it is not `undefined`, else the container attribute parsed as a number when it is numeric, else the fallback. It replaces the `||` chains so `0` is honoured. The same helper is applied per line for line attributes. New options: `wordDelay` (default 60 ms, response streaming), `duration` (default 1200 ms, thinking and tool spinners) and `promptMarker` (default `>`).

**`lineData` uses the DOM API, not strings.** Each entry becomes `document.createElement('span')`. `type` → `data-ty`, `value` → `textContent`, every other key → `setAttribute('data-ty-<key>', String(v))`. `setAttribute` cannot break out of an attribute, and `textContent` cannot create elements. Lines authored in HTML stay as written: the page author controls that markup. The animated types already flatten it to text.

**`init()` returns the animation promise.** This lets tests and embedders `await` completion. The constructor behaviour is unchanged.

**Tests run on happy-dom under `node --test`.** `test/setup.js` creates a happy-dom `Window` and assigns `document` and `getComputedStyle` to `globalThis`. `atermynal.js` gets a guarded `module.exports = Atermynal` and a `document.currentScript?.` guard on auto-init, so `require()` works in Node and is a no-op in the browser. Intermediate states (each typed character, each streamed word) are asserted by overriding `_wait` on the instance to record the line's text, then resolve. Real browsers verify the visuals (theming, title, layout) by opening the examples, because happy-dom does not compute CSS.

**Theming uses variables scoped to `[data-atermynal]`.** `--atermynal-bg`, `-fg`, `-dim`, `-accent`, `-ok`, `-error` and `-font` are defined on the container selector, not on `:root`, so per-container overrides cascade and two widgets on one page don't collide. The title is `[data-atermynal]::after { content: attr(data-ty-title) }`. The cursor uses `content: attr(data-ty-cursor) / ""` so screen readers skip it.

**Renames use `git mv`**, so file history follows `termynal.js` → `atermynal.js`.

## Risks / Trade-offs

- [happy-dom deviates from browsers] → Tests cover DOM structure and timing only. A task opens both examples in a real browser before review.
- [`/ ""` alt-text syntax in `content` is unsupported in old browsers] → Those browsers drop the declaration and show no cursor. That's acceptable for a decorative glyph.
- [Braille spinner glyphs are missing from some monospace fonts] → The font stack falls back to the system font. That's acceptable, and a later theme option can swap the frames.
- [The BREAKING renames affect anyone tracking upstream termynal] → This is a fork with no published package, so there are no consumers to migrate.
