# Usage

Include the stylesheet in your page's `<head>`:

```html
<link rel="stylesheet" href="agentermynal.css">
```

## Data attributes

Create a session element and mark each line with a `data-aty` attribute. Everything else in it is ignored.

```html
<div id="session" data-aty-title="my-agent">
    <span data-aty="prompt">fix the failing test</span>
    <span data-aty="thinking">Run the tests first.</span>
    <span data-aty="tool" data-aty-name="Bash" data-aty-result="3 passed">npm test</span>
    <span data-aty="response">All tests pass.</span>
</div>
```

Then include `agentermynal.js` and name the session element(s) in `data-aty-sessions`. Separate several with `|`, for example `#one|#two`.

```html
<script src="agentermynal.js" data-aty-sessions="#session"></script>
```

The window title comes from the session element's `data-aty-title` attribute. Without it, the title is empty.

## From JavaScript

The constructor takes a selector or element and an optional [settings](settings.md) object. `init()` returns a promise that resolves when the animation has finished.

```javascript
const widget = new Agentermynal('#session', { startDelay: 0, noInit: true });
await widget.init();
```

## Lines as data

Each `lineData` entry becomes one line. `type` sets `data-aty`, `value` sets the text, and any other key sets the matching `data-aty-<key>` attribute.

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
