# Theming

Colours and the font are CSS custom properties on the session element. Override them for all widgets or for one:

```css
#session {
    --aterm-bg: #2b2140;
}
```

| Property | Used for |
| --- | --- |
| `--aterm-bg` | Window background. |
| `--aterm-fg` | Text. |
| `--aterm-dim` | Title, `$` marker, thinking text, tool results. |
| `--aterm-accent` | Prompt marker, spinners. |
| `--aterm-ok` | `✓` marker. |
| `--aterm-error` | `✗` marker. |
| `--aterm-font` | Font family. |

For anything else, add your own rules, for example `[data-aterm-prompt=">>>"]::before { color: red; }`.
