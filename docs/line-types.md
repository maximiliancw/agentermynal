# Line types

The `data-ty` attribute (or `type` in line data) sets how a line renders.

| `data-ty` | Renders as |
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
<span data-ty>12 passed</span>
```

## input

```html
<span data-ty="input">npm test</span>
```

## progress

```html
<span data-ty="progress"></span>
```

## prompt

```html
<span data-ty="prompt">fix the test</span>
```

## thinking

```html
<span data-ty="thinking">Run the tests first.</span>
```

## tool

```html
<span data-ty="tool" data-ty-name="Read" data-ty-result="Read 42 lines">src/date.js</span>
<span data-ty="tool" data-ty-name="Bash" data-ty-status="error"
    data-ty-result="1 failed&#10;  expected 1, got 2">npm test</span>
```

## response

```html
<span data-ty="response">Fixed.

All tests pass.</span>
```

## Line attributes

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

In line data, drop the `data-ty-` prefix: `{ type: 'tool', name: 'Bash', status: 'error' }`.
