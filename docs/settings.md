# Settings

Pass settings to the constructor, or set them as `data-aty-<name>` attributes on the session element (for example `data-aty-startDelay="0"`); `prefix`, `noInit` and `lineData` work only in the constructor. A value of `0` is honoured.

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `prefix` | string | `aty` | Prefix for data attributes. `agentermynal.css` assumes `aty`. |
| `startDelay` | number | `600` | Delay before the animation starts, in ms. |
| `typeDelay` | number | `90` | Delay between typed characters and progress steps, in ms. |
| `lineDelay` | number | `1500` | Delay after each line, in ms. |
| `wordDelay` | number | `60` | Delay between streamed response words, in ms. |
| `duration` | number | `1200` | How long thinking and tool spinners run, in ms. |
| `promptMarker` | string | `>` | Marker before `prompt` lines. |
| `progressLength` | number | `40` | Number of characters in the progress bar. |
| `progressChar` | string | `█` | Progress bar character. |
| `progressPercent` | number | `100` | Percentage the progress bar stops at. |
| `cursor` | string | `▋` | Cursor character. |
| `noInit` | boolean | `false` | Don't start on construction; call `init()` yourself. |
| `lineData` | Object[] | `[]` | Lines passed as data, added after the session element's own lines. |

Individual lines can override most of these; see the [line attributes](line-types.md#line-attributes).
