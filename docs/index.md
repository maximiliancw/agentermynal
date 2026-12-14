# agentermynal

agentermynal animates coding and chat agent sessions as a terminal UI: the user's prompt, the agent thinking, tool calls with their results, and the streamed response. Shell lines (typed input, progress bars, plain output) still work, so you can mix both in one session.

It is one plain JavaScript file and one CSS file, with no runtime dependencies and no build step. You write the session in **plain HTML** or pass it as **data**, and style it with **plain CSS**. Visitors without JavaScript still see the text of every line, just not animated.

agentermynal needs a browser with `async`/`await`, optional chaining and static class fields (any current browser).

See the [demo](demo.md), then [install](install.md) it and read [usage](usage.md).

## Credit

Originally based on [termynal.js](https://github.com/ines/termynal) by Ines Montani. MIT licensed.
