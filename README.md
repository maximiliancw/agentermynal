# agentermynal.js

Animated coding and chat agent sessions for the web. One JavaScript file, one CSS file, and zero dependencies.

## Quick start

Via npm:

```sh
npm install agentermynal
```

Or load both files from a CDN (pin a version in production, for example `agentermynal@<version>`):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/agentermynal/agentermynal.css">
<script src="https://cdn.jsdelivr.net/npm/agentermynal/agentermynal.js" data-aterm-sessions="#session"></script>
```

You can also download both files directly from [GitHub](https://github.com/maximiliancw/agentermynal).

## Usage

This is a basic usage example:

```html
<link rel="stylesheet" href="agentermynal.css">

<div id="session" data-aterm-title="my-agent">
    <span data-aterm="prompt">fix the failing test</span>
    <span data-aterm="tool" data-aterm-name="Bash" data-aterm-result="3 passed">npm test</span>
    <span data-aterm="response">All tests pass.</span>
</div>

<script src="agentermynal.js" data-aterm-sessions="#session"></script>
```

Want to know more? [Read the full documentation](https://maximiliancw.github.io/agentermynal/), which covers all configuration options and includes a live demo.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## License

MIT. Read [LICENSE](LICENSE) for details.

Originally based on [termynal.js](https://github.com/ines/termynal) by Ines Montani, © 2017 Ines Montani.
