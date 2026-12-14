// Gives agentermynal.js the browser globals it needs under `node --test`.
const { Window } = require('happy-dom');

const window = new Window();
globalThis.document = window.document;
globalThis.getComputedStyle = window.getComputedStyle.bind(window);
