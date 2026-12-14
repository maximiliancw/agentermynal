# session-rendering Specification

## Purpose

Turns a list of session lines, authored in HTML or passed as data, into a timed browser animation of an agent TUI session: prompts, thinking, tool calls and responses, plus the legacy terminal lines.

## Requirements

### Requirement: Widget initialisation
The widget SHALL start from a script attribute naming one or more session elements, separated by `|`, or from a constructor call with a session element and options. Lines come from the session element's marked children followed by any `lineData` entries.

#### Scenario: Script attribute starts the widget
- **WHEN** the script is included with `data-aterm-sessions="#a|#b"`
- **THEN** both `#a` and `#b` are animated

#### Scenario: Markup lines precede data lines
- **GIVEN** a session element with one marked line and the constructor option `lineData` with one entry
- **WHEN** the animation completes
- **THEN** the session element shows the markup line first, then the data line

#### Scenario: noInit defers the start
- **WHEN** the widget is constructed with `noInit: true`
- **THEN** the session element is left unchanged until initialisation is called

#### Scenario: Unmatched selector
- **WHEN** the constructor is given a selector that matches no element
- **THEN** it throws an error that names the selector
- **AND** a script attribute logs that error as a warning and still starts its other sessions

### Requirement: Prompt lines
A `prompt` line SHALL be typed out one character at a time behind a prompt marker, with a cursor shown while typing. The marker defaults to `>` and can be overridden per line with `prompt`.

#### Scenario: Prompt is typed out
- **WHEN** a `prompt` line with text `fix the tests` is reached
- **THEN** its text grows one character per type delay until it reads `fix the tests`
- **AND** a cursor is shown while typing and removed afterwards

#### Scenario: Custom prompt marker
- **WHEN** a `prompt` line sets `prompt` to `you:`
- **THEN** the line is shown behind the marker `you:` instead of `>`

### Requirement: Response lines
A `response` line SHALL be streamed word by word. Whitespace and line breaks in the text are preserved.

#### Scenario: Response streams in words
- **WHEN** a `response` line with text `All tests pass.` is reached
- **THEN** it shows `All`, then `All tests`, then `All tests pass.`, one step per word delay

#### Scenario: Line breaks survive streaming
- **WHEN** a `response` line's text contains a line break
- **THEN** the finished line shows the break at the same position

### Requirement: Thinking lines
A `thinking` line SHALL show an animated spinner with a label for its duration, then replace the spinner with a done marker and show its text, dimmed. The label defaults to `Thinking…`. A line without text keeps the label.

#### Scenario: Thinking resolves to its text
- **WHEN** a `thinking` line with text `Check the failing test first.` and duration 300 ms is reached
- **THEN** it shows a spinner and `Thinking…` for 300 ms
- **AND** it then shows a done marker and `Check the failing test first.`

#### Scenario: Thinking without text keeps the label
- **WHEN** a `thinking` line without text completes
- **THEN** it shows the done marker and `Thinking…`

### Requirement: Tool lines
A `tool` line SHALL show `Name(args)`, with `name` taken from the line and `args` from its text, plus a spinner for its duration. It then shows an ok marker, or an error marker when `status` is `error`. An optional `result` is shown below it, indented.

#### Scenario: Successful tool call
- **WHEN** a `tool` line with name `Bash`, text `npm test` and result `3 passed` completes
- **THEN** it shows the ok marker, `Bash(npm test)`, and `3 passed` beneath

#### Scenario: Failed tool call
- **WHEN** a `tool` line with status `error` completes
- **THEN** it shows the error marker instead of the ok marker

#### Scenario: Multi-line result
- **WHEN** a tool `result` contains line breaks
- **THEN** each line of the result is shown at the same indentation

### Requirement: Legacy terminal lines
The `input`, `progress` and untyped output lines SHALL keep their termynal behaviour, so they can be mixed with agent lines in one session.

#### Scenario: Mixed session
- **WHEN** a session contains `prompt`, `tool`, `input`, `progress` and plain lines
- **THEN** each is rendered in order with its own behaviour

### Requirement: Text-safe data lines
Text and attribute values from `lineData` SHALL be rendered as literal text. No markup or script contained in them is ever interpreted.

#### Scenario: Markup in a data value is shown literally
- **WHEN** a `lineData` entry has the value `<img src=x onerror=alert(1)>`
- **THEN** the line shows that exact text and no `img` element is created

#### Scenario: Quotes in a data attribute cannot inject attributes
- **WHEN** a `lineData` entry has the name `x" onclick="alert(1)`
- **THEN** no `onclick` attribute exists on any rendered element

#### Scenario: Tool result from data is literal
- **WHEN** a `tool` entry's result contains `<b>bold</b>`
- **THEN** the result shows the literal text `<b>bold</b>`

### Requirement: Timing options
Delays SHALL be configurable per widget, through options or session element attributes, and per line through line attributes. Line values take precedence. A delay of `0` is honoured.

#### Scenario: Per-line delay overrides widget delay
- **WHEN** the widget's line delay is 1000 ms and a line sets its delay to 0
- **THEN** the next line starts without the 1000 ms pause

#### Scenario: Zero widget delays
- **WHEN** a widget is created with every delay option set to 0
- **THEN** it renders the whole session without waiting on any of the defaults

### Requirement: Window title
The window chrome SHALL display the session element's `data-aterm-title` value as its title, and no title when the attribute is absent.

#### Scenario: Title shown
- **WHEN** the session element has `data-aterm-title="my-agent"`
- **THEN** the window title reads `my-agent`

### Requirement: Theming
Colours and the font SHALL be controlled by custom properties prefixed `--aterm-` on the session element. Overriding them on one session element does not affect others.

#### Scenario: Per-session theme
- **WHEN** one session element sets `--aterm-bg` to white and a second sets nothing
- **THEN** only the first session element has a white background

### Requirement: Decorative glyphs are hidden from assistive technology
Spinners, the thinking marker and the cursor SHALL be hidden from screen readers, while line text stays readable. A finished tool line's status marker SHALL be announced as its status instead.

#### Scenario: Spinner is hidden
- **WHEN** a `tool` line is running
- **THEN** its spinner element is marked hidden from assistive technology and `Bash(npm test)` remains in the accessible text

#### Scenario: Tool status is announced
- **WHEN** a `tool` line completes
- **THEN** its marker is exposed to assistive technology as `succeeded`, or `failed` when `status` is `error`

### Requirement: Reduced motion renders the session at once
When the user prefers reduced motion, the widget SHALL skip all animation delays and render every line in its final state, and the cursor SHALL not blink.

#### Scenario: Reduced motion
- **WHEN** `prefers-reduced-motion: reduce` matches and a session with `prompt`, `tool` and `response` lines starts
- **THEN** all lines appear in their final state without waiting for the configured delays
