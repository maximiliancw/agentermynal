# Tasks

## 1. Setup

- [x] 1.1 `git mv termynal.js atermynal.js` and `git mv termynal.css atermynal.css`; rename the class to `Atermynal` and the attributes `data-termynal` and `data-termynal-container` to `data-atermynal` and `data-atermynal-container`. Verify: `grep -ri termynal atermynal.js atermynal.css` shows only the credit to the original author.
- [x] 1.2 Delete `termynal.min.js` and drop it from the `exclude` in `.pre-commit-config.yaml`. Verify: `prek run --all-files` passes.
- [x] 1.3 Add `package.json` (`"test": "node --test"`, devDependency `happy-dom`) and `.gitignore` with `node_modules/`, then `npm install`. Verify: `git status` does not list `node_modules`.
- [x] 1.4 Add `test/setup.js` (happy-dom globals), a guarded `module.exports`, and the `document.currentScript?.` guard. Verify: a smoke test that `require`s `atermynal.js` passes under `npm test`.
- [x] 1.5 Add a local prek hook running `npm test` with `pass_filenames: false`. Verify: `prek run --all-files` runs and passes it.

## 2. Widget initialisation and timing options

- [x] 2.1 Test "Script attribute starts the widget": `data-atermynal-container="#a|#b"` animates both containers.
- [x] 2.2 Test "Markup lines precede data lines".
- [x] 2.3 Test "noInit defers the start": the container is unchanged until `await init()`.
- [x] 2.4 Test "Per-line delay overrides widget delay": the recorded `_wait` calls show 0, not 1000, after that line.
- [x] 2.5 Test "Zero widget delays": no `_wait` call uses a default value.
- [x] 2.6 Implement `_opt()` with `??` and the NaN check, return the promise from `init()`, and read the new options `wordDelay`, `duration` and `promptMarker`. Verify: tests 2.1–2.5 pass.

## 3. Text-safe data lines

- [x] 3.1 Test "Markup in a data value is shown literally": no `img` element is created.
- [x] 3.2 Test "Quotes in a data attribute cannot inject attributes": no `onclick` attribute.
- [x] 3.3 Test "Tool result from data is literal": the result text equals `<b>bold</b>`, and there is no `b` element.
- [x] 3.4 Rewrite `lineDataToElements()` with `createElement`, `setAttribute` and `textContent`, and delete `_attributes()`. Verify: tests 3.1–3.2 pass (3.3 passes after group 7).

## 4. Legacy terminal lines

- [x] 4.1 Test "Mixed session": `prompt`, `tool`, `input`, `progress` and plain lines render in order, each with its behaviour (`input` typed, `progress` ending in `100%`).
- [x] 4.2 Keep `input`, `progress` and plain lines working after the dispatch changes. Verify: test 4.1 passes once groups 5–7 land.

## 5. Prompt and response lines

- [x] 5.1 Test "Prompt is typed out": the recorded states grow one character at a time, and the cursor is removed at the end.
- [x] 5.2 Test "Custom prompt marker": a `prompt` line with `prompt="you:"` shows the marker `you:`.
- [x] 5.3 Implement the `prompt` type, reusing `type()` with the default marker. Verify: tests 5.1–5.2 pass.
- [x] 5.4 Test "Response streams in words": the states are `All`, `All tests`, `All tests pass.`.
- [x] 5.5 Test "Line breaks survive streaming": the final text equals the input, including `\n`.
- [x] 5.6 Implement the `response` type (`stream()`, split that keeps whitespace, `wordDelay`). Verify: tests 5.4–5.5 pass.

## 6. Thinking lines

- [x] 6.1 Test "Thinking resolves to its text": spinner and `Thinking…` while running, then `∴` and the text.
- [x] 6.2 Test "Thinking without text keeps the label".
- [x] 6.3 Implement `thinking()` with the spinner interval and the marker, label and text parts. Verify: tests 6.1–6.2 pass, and no interval is left running (the test checks that the spinner text stops changing).

## 7. Tool lines and decorative glyphs

- [x] 7.1 Test "Successful tool call": `✓`, `Bash(npm test)`, and the result `3 passed`.
- [x] 7.2 Test "Failed tool call": `✗` when `status="error"`.
- [x] 7.3 Test "Multi-line result": the result text keeps its `\n`, inside one `.aty-result` element.
- [x] 7.4 Test "Spinner is hidden": the marker has `aria-hidden="true"`, and the label text is `Bash(npm test)`.
- [x] 7.5 Implement `tool()`, sharing the spinner and marker code with `thinking()`. Verify: tests 7.1–7.4 and 3.3 pass.
- [x] 7.6 Test "Tool status is announced" and expose the finished tool marker as `role="img"` with `aria-label` `succeeded`/`failed`. Verify: the test passes.

## 8. Stylesheet

- [x] 8.1 Add a second, themed container (overriding `--atermynal-bg`) to `example.html`, and a `data-ty-title` on the first. These are the visual checks for "Per-container theme" and "Title shown".
- [x] 8.2 Rewrite `atermynal.css`: `--atermynal-*` variables on `[data-atermynal]`, the title from `data-ty-title`, styles for prompt, response, thinking, tool and result (`white-space: pre-wrap`), ok/error colours, and the cursor with `/ ""` alt text. Verify: `prek run --all-files` passes, and 9.2 checks the look.

## 9. Examples and integration

- [x] 9.1 Rewrite `example.html` (HTML API) and add `example-linedata.html` (JS API), both showing the same synthetic agent session that uses every line type. Delete `example2.html` and `example3.html`. Verify: `grep -l termynal.js *.html` is empty.
- [x] 9.2 Open both examples in a real browser. Verify: every line type animates, the title shows, the themed container differs only in background, and the console has no errors.
- [x] 9.3 Run `npm test` and `prek run --all-files`. Verify: both pass.

## Workflow follow-up

- Review gates (`/simplify`, `/code-review high --fix`, `verifier`), then `openspec-verify-change`.
- Archive the change as the last commit of this work item.
