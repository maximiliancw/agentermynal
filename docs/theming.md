# Theming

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
