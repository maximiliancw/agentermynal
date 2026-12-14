require('./setup');
const test = require('node:test');
const assert = require('node:assert/strict');
const { setTimeout: sleep } = require('node:timers/promises');
const Agentermynal = require('../agentermynal.js');

const ZERO = { startDelay: 0, typeDelay: 0, lineDelay: 0, wordDelay: 0, duration: 0 };

function mount(html) {
    document.body.innerHTML = `<div id="t">${html}</div>`;
    return document.querySelector('#t');
}

/** A widget whose `_wait` resolves at once and records each delay with the newest line's state. */
function widget(html, options = {}) {
    const t = new Agentermynal(mount(html), { ...ZERO, ...options, noInit: true });
    t.waits = [];
    t._wait = async ms => {
        const line = t.container.lastElementChild;
        t.waits.push({
            ms,
            line,
            text: line?.textContent,
            cursor: line?.hasAttribute('data-aterm-cursor'),
            ...(line && parts(line)),
            hidden: line?.querySelector('.aterm-marker')?.getAttribute('aria-hidden'),
        });
    };
    return t;
}

const waitsFor = (t, line) => t.waits.filter(w => w.line === line);

/** The distinct texts a line showed while it was the newest line, in order. */
function states(t, line) {
    return waitsFor(t, line).map(w => w.text).filter((text, i, all) => text !== all[i - 1]);
}

function parts(line) {
    const text = cls => line.querySelector(`.aterm-${cls}`)?.textContent;
    return { marker: text('marker'), label: text('label'), result: text('result') };
}

// Widget initialisation and timing options

test('Script attribute starts the widget', async () => {
    const zero = 'data-aterm-startDelay="0" data-aterm-lineDelay="0"';
    document.body.innerHTML = `<div id="a" ${zero}><span data-aterm>one</span></div>`
        + `<div id="b" ${zero}><span data-aterm>two</span></div>`;
    const script = document.createElement('script');
    script.setAttribute('data-aterm-sessions', '#a|#missing|#b');
    Object.defineProperty(document, 'currentScript', { value: script, configurable: true });
    const warnReal = console.warn;
    const warnings = [];
    console.warn = message => warnings.push(message);
    try {
        delete require.cache[require.resolve('../agentermynal.js')];
        require('../agentermynal.js');
    } finally {
        delete document.currentScript;
        console.warn = warnReal;
    }
    assert.deepEqual(warnings, ['agentermynal: no element matches #missing']);
    await sleep(50);
    for (const [id, text] of [['#a', 'one'], ['#b', 'two']]) {
        const container = document.querySelector(id);
        assert.ok(container.hasAttribute('data-aterm-session'));
        assert.equal(container.textContent, text);
    }
});

test('Markup lines precede data lines', async () => {
    const t = widget('<span data-aterm>markup</span>', { lineData: [{ value: 'data' }] });
    await t.init();
    assert.deepEqual([...t.container.children].map(c => c.textContent), ['markup', 'data']);
});

test('noInit defers the start', async () => {
    const container = mount('<span data-aterm="input">ls</span>');
    const before = container.innerHTML;
    const t = new Agentermynal(container, { ...ZERO, noInit: true });
    assert.equal(container.innerHTML, before);
    await t.init();
    assert.ok(container.hasAttribute('data-aterm-session'));
    assert.equal(container.textContent, 'ls');
});

test('Per-line delay overrides widget delay', async () => {
    const t = widget('<span data-aterm data-aterm-delay="0">a</span><span data-aterm>b</span>', { lineDelay: 1000 });
    await t.init();
    const [a, b] = t.container.children;
    assert.deepEqual(waitsFor(t, a).map(w => w.ms), [0]);
    assert.deepEqual(waitsFor(t, b).map(w => w.ms), [1000]);
});

const SESSION = `
<span data-aterm="prompt">fix the tests</span>
<span data-aterm="thinking">Check the failing test first.</span>
<span data-aterm="tool" data-aterm-name="Bash" data-aterm-result="3 passed">npm test</span>
<span data-aterm="input">ls</span>
<span data-aterm="progress"></span>
<span data-aterm="response">All tests pass.</span>
<span data-aterm>done</span>`;

test('Zero widget delays', async () => {
    const t = widget(SESSION);
    await t.init();
    assert.ok(t.waits.length > 0);
    assert.deepEqual(t.waits.filter(w => w.ms !== 0), []);
});

// Text-safe data lines

test('Markup in a data value is shown literally', async () => {
    const value = '<img src=x onerror=alert(1)>';
    const t = widget('', { lineData: [{ value }] });
    await t.init();
    assert.equal(t.container.querySelector('img'), null);
    assert.equal(t.container.textContent, value);
});

test('Quotes in a data attribute cannot inject attributes', async () => {
    const name = 'x" onclick="alert(1)';
    const t = widget('', { lineData: [{ type: 'tool', name, value: 'npm test' }] });
    await t.init();
    assert.equal(t.container.querySelector('[onclick]'), null);
    assert.equal(parts(t.container.firstElementChild).label, `${name}(npm test)`);
});

test('Tool result from data is literal', async () => {
    const t = widget('', { lineData: [{ type: 'tool', name: 'Bash', value: 'npm test', result: '<b>bold</b>' }] });
    await t.init();
    assert.equal(t.container.querySelector('b'), null);
    assert.equal(parts(t.container.firstElementChild).result, '<b>bold</b>');
});

// Legacy terminal lines

test('Mixed session', async () => {
    const t = widget(SESSION);
    await t.init();
    const lines = [...t.container.children];
    assert.deepEqual(lines.map(l => l.getAttribute('data-aterm')),
        ['prompt', 'thinking', 'tool', 'input', 'progress', 'response', '']);
    const input = lines[3];
    assert.deepEqual(states(t, input), ['', 'l', 'ls']);
    assert.match(lines[4].textContent, /100%$/);
    assert.equal(parts(lines[2]).label, 'Bash(npm test)');
    assert.equal(lines[6].textContent, 'done');
});

test('Progress stops at the maximum percent', async () => {
    const t = widget('<span data-aterm="progress" data-aterm-progressLength="10" data-aterm-progressPercent="50"></span>');
    await t.init();
    assert.equal(t.container.firstElementChild.textContent, '█████ 50%');
});

// Prompt lines

test('Prompt is typed out', async () => {
    const t = widget('<span data-aterm="prompt">fix the tests</span>');
    await t.init();
    const line = t.container.firstElementChild;
    const text = 'fix the tests';
    assert.deepEqual(states(t, line), [...text].map((_, i) => text.slice(0, i)).concat(text));
    const typing = waitsFor(t, line).filter(w => w.text !== text);
    assert.ok(typing.every(w => w.cursor));
    assert.equal(line.hasAttribute('data-aterm-cursor'), false);
});

test('Per-line cursor overrides the widget cursor', async () => {
    const t = widget('<span data-aterm="input" data-aterm-cursor="|">ls</span>');
    const line = t.container.firstElementChild;
    const seen = [];
    t._wait = async () => seen.push(line.getAttribute('data-aterm-cursor'));
    await t.init();
    assert.ok(seen.includes('|'));
    assert.ok(!seen.includes('▋'));
});

test('Custom prompt marker', async () => {
    const t = widget('<span data-aterm="prompt" data-aterm-prompt="you:">hi</span><span data-aterm="prompt">hi</span>');
    await t.init();
    const [custom, plain] = t.container.children;
    assert.equal(custom.getAttribute('data-aterm-prompt'), 'you:');
    assert.equal(plain.getAttribute('data-aterm-prompt'), '>');
});

// Response lines

test('Response streams in words', async () => {
    const t = widget('<span data-aterm="response">All tests pass.</span>');
    await t.init();
    const line = t.container.firstElementChild;
    assert.deepEqual(states(t, line).filter(Boolean), ['All', 'All tests', 'All tests pass.']);
});

test('Line breaks survive streaming', async () => {
    const value = 'Line one.\n\n  Line two.\n';
    const t = widget('', { lineData: [{ type: 'response', value }] });
    await t.init();
    assert.equal(t.container.firstElementChild.textContent, value);
});

// Thinking lines

test('Thinking resolves to its text', async () => {
    const t = widget('<span data-aterm="thinking" data-aterm-duration="300">Check the failing test first.</span>');
    await t.init();
    const line = t.container.firstElementChild;
    const running = waitsFor(t, line).find(w => w.ms === 300);
    assert.ok(running, 'waits for the line duration');
    assert.match(running.marker, /^[⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏]$/);
    assert.equal(running.label, 'Thinking…');
    assert.deepEqual(parts(line), { marker: '∴', label: 'Check the failing test first.', result: undefined });
});

test('Thinking without text keeps the label', async () => {
    const t = widget('<span data-aterm="thinking"></span>');
    await t.init();
    assert.deepEqual(parts(t.container.firstElementChild), { marker: '∴', label: 'Thinking…', result: undefined });
});

test('Spinner animates while running and stops afterwards', async () => {
    const container = mount('<span data-aterm="thinking" data-aterm-duration="250"></span>');
    const t = new Agentermynal(container, { ...ZERO, noInit: true });
    const frames = new Set();
    const done = t.init();
    const poll = setInterval(() => frames.add(container.querySelector('.aterm-marker')?.textContent), 20);
    await done;
    clearInterval(poll);
    assert.ok(frames.size > 2, `saw frames ${[...frames]}`);
    await sleep(100);
    assert.equal(container.querySelector('.aterm-marker').textContent, '∴');
});

// Tool lines

test('Successful tool call', async () => {
    const t = widget('<span data-aterm="tool" data-aterm-name="Bash" data-aterm-result="3 passed">npm test</span>');
    await t.init();
    assert.deepEqual(parts(t.container.firstElementChild), { marker: '✓', label: 'Bash(npm test)', result: '3 passed' });
});

test('Failed tool call', async () => {
    const t = widget('<span data-aterm="tool" data-aterm-name="Bash" data-aterm-status="error">npm test</span>');
    await t.init();
    assert.deepEqual(parts(t.container.firstElementChild), { marker: '✗', label: 'Bash(npm test)', result: undefined });
});

test('Multi-line result', async () => {
    const result = '3 passed\n1 skipped';
    const t = widget('', { lineData: [{ type: 'tool', name: 'Bash', value: 'npm test', result }] });
    await t.init();
    const results = t.container.querySelectorAll('.aterm-result');
    assert.equal(results.length, 1);
    assert.equal(results[0].textContent, result);
});

test('Spinner is hidden', async () => {
    const t = widget('<span data-aterm="tool" data-aterm-name="Bash" data-aterm-duration="500">npm test</span>');
    await t.init();
    const running = t.waits.find(w => w.ms === 500);
    assert.equal(running.hidden, 'true');
    assert.equal(running.label, 'Bash(npm test)');
});

test('Tool status is announced', async () => {
    const t = widget('<span data-aterm="tool" data-aterm-name="Bash">a</span>'
        + '<span data-aterm="tool" data-aterm-name="Bash" data-aterm-status="error">b</span>'
        + '<span data-aterm="thinking"></span>');
    await t.init();
    const [ok, failed, thinking] = [...t.container.querySelectorAll('.aterm-marker')];
    for (const [marker, label] of [[ok, 'succeeded'], [failed, 'failed']]) {
        assert.equal(marker.hasAttribute('aria-hidden'), false);
        assert.equal(marker.getAttribute('role'), 'img');
        assert.equal(marker.getAttribute('aria-label'), label);
    }
    assert.equal(thinking.getAttribute('aria-hidden'), 'true');
});

test('Unmatched selector names the selector', () => {
    assert.throws(() => new Agentermynal('#nope'), /no element matches #nope/);
});

test('Reduced motion renders the session at once', async () => {
    globalThis.matchMedia = () => ({ matches: true });
    const setTimeoutReal = globalThis.setTimeout;
    let timers = 0;
    globalThis.setTimeout = (...args) => { timers++; return setTimeoutReal(...args); };
    try {
        const t = new Agentermynal(mount('<span data-aterm="prompt">hi</span>'
            + '<span data-aterm="tool" data-aterm-name="Bash">ls</span>'
            + '<span data-aterm="response">done</span>'), { noInit: true });
        await t.init();
        assert.equal(timers, 0);
        assert.match(t.container.textContent, /hi.*Bash.*done/s);
    } finally {
        globalThis.setTimeout = setTimeoutReal;
        delete globalThis.matchMedia;
    }
});
