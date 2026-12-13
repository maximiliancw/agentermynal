# atermynal.js: animated agent sessions in the browser

atermynal animates coding and chat agent sessions as a terminal UI: the user's prompt, the agent thinking, tool calls with their results, and the streamed response. Shell lines (typed input, progress bars, plain output) still work, so you can mix both in one session.

It is a fork of [termynal.js](https://github.com/ines/termynal) by Ines Montani and keeps its approach: one plain JavaScript file and one CSS file, no runtime dependencies, no build step. You write the session in **plain HTML** or pass it as **data**, and style it with **plain CSS**. Visitors without JavaScript still see the text of every line, just not animated.

## Examples

* [`example.html`](example.html): a session written in HTML, plus a second widget with its own theme.
* [`example-linedata.html`](example-linedata.html): the same session passed as data from JavaScript.

## Usage

Include the stylesheet in your page's `<head>`:

```html
<link rel="stylesheet" href="atermynal.css">
```

Create a container and mark each line with a `data-ty` attribute. Everything else in the container is ignored.

```html
<div id="session" data-ty-title="my-agent">
    <span data-ty="prompt">fix the failing test</span>
    <span data-ty="thinking">Run the tests first.</span>
    <span data-ty="tool" data-ty-name="Bash" data-ty-result="3 passed">npm test</span>
    <span data-ty="response">All tests pass.</span>
</div>
```

Then include [`atermynal.js`](atermynal.js) and name the container(s) in `data-atermynal-container`. Separate several containers with `|`, for example `#one|#two`.

```html
<script src="atermynal.js" data-atermynal-container="#session"></script>
```

Or start it from JavaScript. The constructor takes a selector or element and an optional settings object. `init()` returns a promise that resolves when the animation has finished.

```javascript
const widget = new Atermynal('#session', { startDelay: 0, noInit: true });
await widget.init();
```

atermynal needs a browser with `async`/`await`, optional chaining and static class fields (any current browser).

## Line types

| `data-ty` | Renders as | Example |
| --- | --- | --- |
| *(empty)* | Plain output, no animation. | `<span data-ty>12 passed</span>` |
| `input` | A shell command typed out behind `$`, with a cursor. | `<span data-ty="input">npm test</span>` |
| `progress` | An animated progress bar. | `<span data-ty="progress"></span>` |
| `prompt` | The user's message, typed out behind `>`, with a cursor. | `<span data-ty="prompt">fix the test</span>` |
| `thinking` | A spinner and `Thinking…` for the line's duration, then `∴` and the text, dimmed. Without text, the label stays. | `<span data-ty="thinking">Run the tests first.</span>` |
| `tool` | A spinner and `Name(args)` for the line's duration, then `✓`, or `✗` when the status is `error`, with an optional result below. The text is the arguments. | `<span data-ty="tool" data-ty-name="Read">src/date.js</span>` |
| `response` | The agent's answer, streamed word by word. Line breaks are kept. | `<span data-ty="response">Fixed.</span>` |

### Line attributes

| Attribute | Applies to | Description |
| --- | --- | --- |
| `data-ty-delay` | all | Pause after this line, in ms. Overrides `lineDelay`. |
| `data-ty-prompt` | `input`, `prompt`, plain | Marker shown before the line, for example `>>>` or `you:`. |
| `data-ty-cursor` | `input`, `prompt` | Cursor character for this line. |
| `data-ty-typeDelay` | `input`, `prompt`, `progress` | Delay per typed character or progress step, in ms. |
| `data-ty-wordDelay` | `response` | Delay per streamed word, in ms. |
| `data-ty-duration` | `thinking`, `tool` | How long the spinner runs, in ms. |
| `data-ty-label` | `thinking` | Label next to the spinner. Default `Thinking…`. |
| `data-ty-name` | `tool` | Tool name, shown as `Name(args)`. |
| `data-ty-status` | `tool` | `error` shows `✗` instead of `✓`. |
| `data-ty-result` | `tool` | Result shown indented below the call. Use `&#10;` for line breaks in HTML. |
| `data-ty-progressLength`, `data-ty-progressChar`, `data-ty-progressPercent` | `progress` | Bar length, bar character, and the percentage to stop at. |

Markers such as `$`, `>` and the cursor are CSS pseudo-elements, so they are not copied when a visitor copies the text.

## Settings

Pass settings to the constructor, or set them as `data-ty-<name>` attributes on the container (for example `data-ty-startDelay="0"`); `prefix`, `noInit` and `lineData` work only in the constructor. A value of `0` is honoured.

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `prefix` | string | `ty` | Prefix for data attributes. `atermynal.css` assumes `ty`. |
| `startDelay` | number | `600` | Delay before the animation starts, in ms. |
| `typeDelay` | number | `90` | Delay between typed characters and progress steps, in ms. |
| `lineDelay` | number | `1500` | Delay after each line, in ms. |
| `wordDelay` | number | `60` | Delay between streamed response words, in ms. |
| `duration` | number | `1200` | How long thinking and tool spinners run, in ms. |
| `promptMarker` | string | `>` | Marker before `prompt` lines. |
| `progressLength` | number | `40` | Number of characters in the progress bar. |
| `progressChar` | string | `█` | Progress bar character. |
| `progressPercent` | number | `100` | Percentage the progress bar stops at. |
| `cursor` | string | `▋` | Cursor character. |
| `noInit` | boolean | `false` | Don't start on construction; call `init()` yourself. |
| `lineData` | Object[] | `[]` | Lines passed as data, added after the container's own lines. |

The window title comes from the container's `data-ty-title` attribute. Without it, the title is empty.

## Lines as data

Each `lineData` entry becomes one line. `type` sets `data-ty`, `value` sets the text, and any other key sets the matching `data-ty-<key>` attribute.

```javascript
new Atermynal('#session', {
    lineData: [
        { type: 'prompt', value: 'fix the failing test' },
        { type: 'thinking', value: 'Run the tests first.' },
        { type: 'tool', name: 'Bash', value: 'npm test', status: 'error', result: '1 failed\n  expected 1, got 2' },
        { type: 'response', value: 'Fixed.\n\nAll tests pass.' },
    ],
});
```

Values in `lineData` are always shown as literal text, never parsed as HTML, so it is safe to pass text you don't control. Plain lines you write as HTML in the container keep their markup; animated lines show only their text.

## Theming

Colours and the font are CSS custom properties on the container. Override them for all widgets or for one:

```css
#session {
    --atermynal-bg: #2b2140;
}
```

| Property | Used for |
| --- | --- |
| `--atermynal-bg` | Window background. |
| `--atermynal-fg` | Text. |
| `--atermynal-dim` | Title, `$` marker, thinking text, tool results. |
| `--atermynal-accent` | Prompt marker, spinners. |
| `--atermynal-ok` | `✓` marker. |
| `--atermynal-error` | `✗` marker. |
| `--atermynal-font` | Font family. |

For anything else, add your own rules, for example `[data-ty-prompt=">>>"]::before { color: red; }`.

## Accessibility

Spinners, the `∴` marker and the cursor are hidden from screen readers. A finished tool call's marker is announced as `succeeded` or `failed`.

## Development

```sh
npm install   # happy-dom, the only (dev) dependency
npm test      # node --test
prek run --all-files
```

The tests run on happy-dom, which does not compute CSS, so check visual changes by opening the examples in a browser.

## License

MIT. See [LICENSE](LICENSE). Based on termynal.js, © 2017 Ines Montani.
