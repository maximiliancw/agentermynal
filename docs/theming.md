# Theming

Colours and the font are CSS custom properties on the session element. Override them for all widgets or for one:

```css
#session {
    --aty-bg: #2b2140;
}
```

| Property | Used for |
| --- | --- |
| `--aty-bg` | Window background. |
| `--aty-fg` | Text. |
| `--aty-dim` | Title, `$` marker, thinking text, tool results. |
| `--aty-accent` | Prompt marker, spinners. |
| `--aty-ok` | `✓` marker. |
| `--aty-error` | `✗` marker. |
| `--aty-font` | Font family. |

For anything else, add your own rules, for example `[data-aty-prompt=">>>"]::before { color: red; }`.
