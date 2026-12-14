# agentermynal.js: animated agent sessions in the browser

Animated coding and chat agent sessions for the web. One JavaScript file, one CSS file, no dependencies.

## Quick start

```sh
npm install agentermynal
```

```html
<link rel="stylesheet" href="agentermynal.css">

<div id="session" data-aterm-title="my-agent">
    <span data-aterm="prompt">fix the failing test</span>
    <span data-aterm="tool" data-aterm-name="Bash" data-aterm-result="3 passed">npm test</span>
    <span data-aterm="response">All tests pass.</span>
</div>

<script src="agentermynal.js" data-aterm-sessions="#session"></script>
```

Full documentation, line types, settings, theming and a live demo: <https://maximiliancw.github.io/agentermynal/>

## Development

```sh
npm install   # dev dependencies only: happy-dom (tests) and openspec (pre-commit hook)
npm test      # node --test
prek run --all-files
```

The tests run on happy-dom, which does not compute CSS, so check visual changes by opening `example.html` in a browser.

## License

MIT. See [LICENSE](LICENSE). Originally based on [termynal.js](https://github.com/ines/termynal) by Ines Montani, © 2017 Ines Montani.
