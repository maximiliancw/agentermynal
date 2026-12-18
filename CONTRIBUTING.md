# Contributing

**agentermynal** animates coding/chat-agent sessions (prompts, thinking, tool calls, responses) in the browser. It is based on [termynal.js](https://github.com/ines/termynal).

Issues and pull requests are welcome on [GitHub](https://github.com/maximiliancw/agentermynal). Thanks in advance for your contribution!

## Layout

- `agentermynal.js`, `agentermynal.css`: the whole library. Plain browser JS, zero runtime dependencies, no build step.
- `test/`: `node --test` suites on happy-dom (`setup.js` wires the DOM).
- `docs/`: Zensical site, deployed to GitHub Pages from `main`. `docs/demo/*` are symlinks to the root files and examples; keep them symlinks (a test checks this).
- `example.html`, `example-linedata.html`: manual visual check, since happy-dom computes no CSS. `example-tabs.js` adds their Read/Raw tabs (examples only, not shipped).
- `openspec/`: specs (`session-rendering`, `package-distribution`, `docs-site`) and changes.

## Commands

```sh
brew install prek     # or: uv tool install prek
prek install          # run the hooks on every commit
npm install           # dev deps only: happy-dom, openspec
npm test              # node --test
prek run --all-files  # what CI runs: hygiene hooks, openspec validate, npm test
```

## Rules

- Never add a runtime dependency or a build step.
- Treat transcript content as untrusted: render it as text, never via `innerHTML`.
- Examples and fixtures use synthetic data only, never real sessions.
- The public attribute API is `data-aterm-*`. Changing it is a breaking change (`feat!:`).
- Non-trivial changes go through OpenSpec (`openspec/config.yaml`): write a test task before each implementation task.
- Conventional Commits. Release Please derives versions and `CHANGELOG.md` from them, so never edit the changelog or version by hand.
- Update `docs/` and `README.md` in the same change when behavior or settings change.
