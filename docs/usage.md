# Usage

Include the stylesheet in your page's `<head>`:

```html
<link rel="stylesheet" href="atermynal.css">
```

## Data attributes

Create a container and mark each line with a `data-ty` attribute. Everything else in the container is ignored.

```html
<div id="session" data-ty-title="my-agent">
    <span data-ty="prompt">fix the failing test</span>
    <span data-ty="thinking">Run the tests first.</span>
    <span data-ty="tool" data-ty-name="Bash" data-ty-result="3 passed">npm test</span>
    <span data-ty="response">All tests pass.</span>
</div>
```

Then include `atermynal.js` and name the container(s) in `data-atermynal-container`. Separate several containers with `|`, for example `#one|#two`.

```html
<script src="atermynal.js" data-atermynal-container="#session"></script>
```

The window title comes from the container's `data-ty-title` attribute. Without it, the title is empty.

## From JavaScript

The constructor takes a selector or element and an optional [settings](settings.md) object. `init()` returns a promise that resolves when the animation has finished.

```javascript
const widget = new Atermynal('#session', { startDelay: 0, noInit: true });
await widget.init();
```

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

Data lines are added after the container's own lines. Their values are always shown as literal text, never parsed as HTML, so it is safe to pass text you don't control. Plain lines you write as HTML in the container keep their markup; animated lines show only their text.

## Accessibility

Spinners, the `∴` marker and the cursor are hidden from screen readers. A finished tool call's marker is announced as `succeeded` or `failed`. Markers such as `$`, `>` and the cursor are CSS pseudo-elements, so they are not copied when a visitor copies the text.
