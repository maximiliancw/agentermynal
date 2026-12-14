# Line types

The `data-aterm` attribute (or `type` in line data) sets how a line renders.

| `data-aterm` | Renders as |
| --- | --- |
| *(empty)* | Plain output, no animation. |
| `input` | A shell command typed out behind `$`, with a cursor. |
| `progress` | An animated progress bar. |
| `prompt` | The user's message, typed out behind `>`, with a cursor. |
| `thinking` | A spinner and `Thinking…` for the line's duration, then `∴` and the text, dimmed. Without text, the label stays. |
| `tool` | A spinner and `Name(args)` for the line's duration, then `✓`, or `✗` when the status is `error`, with an optional result below. The text is the arguments. |
| `response` | The agent's answer, streamed word by word. Line breaks are kept. |

## Plain output

```html
<span data-aterm>12 passed</span>
```

## input

```html
<span data-aterm="input">npm test</span>
```

## progress

```html
<span data-aterm="progress"></span>
```

## prompt

```html
<span data-aterm="prompt">fix the test</span>
```

## thinking

```html
<span data-aterm="thinking">Run the tests first.</span>
```

## tool

```html
<span data-aterm="tool" data-aterm-name="Read" data-aterm-result="Read 42 lines">src/date.js</span>
<span data-aterm="tool" data-aterm-name="Bash" data-aterm-status="error"
    data-aterm-result="1 failed&#10;  expected 1, got 2">npm test</span>
```

## response

```html
<span data-aterm="response">Fixed.

All tests pass.</span>
```

## Line attributes

| Attribute | Applies to | Description |
| --- | --- | --- |
| `data-aterm-delay` | all | Pause after this line, in ms. Overrides `lineDelay`. |
| `data-aterm-prompt` | `input`, `prompt`, plain | Marker shown before the line, for example `>>>` or `you:`. |
| `data-aterm-cursor` | `input`, `prompt` | Cursor character for this line. |
| `data-aterm-typeDelay` | `input`, `prompt`, `progress` | Delay per typed character or progress step, in ms. |
| `data-aterm-wordDelay` | `response` | Delay per streamed word, in ms. |
| `data-aterm-duration` | `thinking`, `tool` | How long the spinner runs, in ms. |
| `data-aterm-label` | `thinking` | Label next to the spinner. Default `Thinking…`. |
| `data-aterm-name` | `tool` | Tool name, shown as `Name(args)`. |
| `data-aterm-status` | `tool` | `error` shows `✗` instead of `✓`. |
| `data-aterm-result` | `tool` | Result shown indented below the call. Use `&#10;` for line breaks in HTML. |
| `data-aterm-progressLength`, `data-aterm-progressChar`, `data-aterm-progressPercent` | `progress` | Bar length, bar character, and the percentage to stop at. |

In line data, drop the `data-aterm-` prefix: `{ type: 'tool', name: 'Bash', status: 'error' }`.
