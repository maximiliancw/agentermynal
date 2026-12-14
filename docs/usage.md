# Usage

Include the stylesheet in your page's `<head>`:

```html
<link rel="stylesheet" href="agentermynal.css">
```

## Data attributes

Create a session element and mark each line with a `data-aterm` attribute. Everything else in it is ignored.

```html
<div id="session" data-aterm-title="my-agent">
    <span data-aterm="prompt">fix the failing test</span>
    <span data-aterm="thinking">Run the tests first.</span>
    <span data-aterm="tool" data-aterm-name="Bash" data-aterm-result="3 passed">npm test</span>
    <span data-aterm="response">All tests pass.</span>
</div>
```

Then include `agentermynal.js` and name the session element(s) in `data-aterm-sessions`. Separate several with `|`, for example `#one|#two`.

```html
<script src="agentermynal.js" data-aterm-sessions="#session"></script>
```

The window title comes from the session element's `data-aterm-title` attribute. Without it, the title is empty.

## From JavaScript

The constructor takes a selector or element and an optional [settings](settings.md) object. It throws an error naming the selector when nothing matches (the script attribute logs a warning for that selector instead and starts the others). `init()` returns a promise that resolves when the animation has finished.

```javascript
const widget = new Agentermynal('#session', { startDelay: 0, noInit: true });
await widget.init();
```

## Lines as data

Each `lineData` entry becomes one line. `type` sets `data-aterm`, `value` sets the text, and any other key sets the matching `data-aterm-<key>` attribute.

```javascript
new Agentermynal('#session', {
    lineData: [
        { type: 'prompt', value: 'fix the failing test' },
        { type: 'thinking', value: 'Run the tests first.' },
        { type: 'tool', name: 'Bash', value: 'npm test', status: 'error', result: '1 failed\n  expected 1, got 2' },
        { type: 'response', value: 'Fixed.\n\nAll tests pass.' },
    ],
});
```

Data lines are added after the session element's own lines. Their values are always shown as literal text, never parsed as HTML, so it is safe to pass text you don't control. Plain lines you write as HTML in the session element keep their markup; animated lines show only their text.

## Accessibility

Spinners, the `∴` marker and the cursor are hidden from screen readers. A finished tool call's marker is announced as `succeeded` or `failed`. Markers such as `$`, `>` and the cursor are CSS pseudo-elements, so they are not copied when a visitor copies the text.

When the user prefers reduced motion (`prefers-reduced-motion: reduce`), the session renders in its final state at once and the cursor does not blink.
