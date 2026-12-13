# atermynal.js: animated agent sessions in the browser

Animated coding and chat agent sessions for the web. One JavaScript file, one CSS file, no dependencies.

Originally based on [termynal.js](https://github.com/ines/termynal) by Ines Montani.

## Quick start

```sh
npm install atermynal
```

```html
<link rel="stylesheet" href="atermynal.css">

<div id="session" data-ty-title="my-agent">
    <span data-ty="prompt">fix the failing test</span>
    <span data-ty="tool" data-ty-name="Bash" data-ty-result="3 passed">npm test</span>
    <span data-ty="response">All tests pass.</span>
</div>

<script src="atermynal.js" data-atermynal-container="#session"></script>
```

Full documentation, line types, settings, theming and a live demo: <https://maximiliancw.github.io/atermynal/>

## Development

```sh
npm install   # dev dependencies only: happy-dom (tests) and openspec (pre-commit hook)
npm test      # node --test
prek run --all-files
```

The tests run on happy-dom, which does not compute CSS, so check visual changes by opening `example.html` in a browser.

## License

MIT. See [LICENSE](LICENSE). Originally based on [termynal.js](https://github.com/ines/termynal) by Ines Montani, © 2017 Ines Montani.
