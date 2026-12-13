# Line types

The `data-aty` attribute (or `type` in line data) sets how a line renders.

| `data-aty` | Renders as |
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
<span data-aty>12 passed</span>
```

## input

```html
<span data-aty="input">npm test</span>
```

## progress

```html
<span data-aty="progress"></span>
```

## prompt

```html
<span data-aty="prompt">fix the test</span>
```

## thinking

```html
<span data-aty="thinking">Run the tests first.</span>
```

## tool

```html
<span data-aty="tool" data-aty-name="Read" data-aty-result="Read 42 lines">src/date.js</span>
<span data-aty="tool" data-aty-name="Bash" data-aty-status="error"
    data-aty-result="1 failed&#10;  expected 1, got 2">npm test</span>
```

## response

```html
<span data-aty="response">Fixed.

All tests pass.</span>
```

## Line attributes

| Attribute | Applies to | Description |
| --- | --- | --- |
| `data-aty-delay` | all | Pause after this line, in ms. Overrides `lineDelay`. |
| `data-aty-prompt` | `input`, `prompt`, plain | Marker shown before the line, for example `>>>` or `you:`. |
| `data-aty-cursor` | `input`, `prompt` | Cursor character for this line. |
| `data-aty-typeDelay` | `input`, `prompt`, `progress` | Delay per typed character or progress step, in ms. |
| `data-aty-wordDelay` | `response` | Delay per streamed word, in ms. |
| `data-aty-duration` | `thinking`, `tool` | How long the spinner runs, in ms. |
| `data-aty-label` | `thinking` | Label next to the spinner. Default `Thinking…`. |
| `data-aty-name` | `tool` | Tool name, shown as `Name(args)`. |
| `data-aty-status` | `tool` | `error` shows `✗` instead of `✓`. |
| `data-aty-result` | `tool` | Result shown indented below the call. Use `&#10;` for line breaks in HTML. |
| `data-aty-progressLength`, `data-aty-progressChar`, `data-aty-progressPercent` | `progress` | Bar length, bar character, and the percentage to stop at. |

In line data, drop the `data-aty-` prefix: `{ type: 'tool', name: 'Bash', status: 'error' }`.
