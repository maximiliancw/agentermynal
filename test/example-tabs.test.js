// Loads the example pages in a happy-dom browser, so their scripts run in page order.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Browser } = require('happy-dom');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

async function open(t, page) {
    const browser = new Browser({ settings: {
        enableJavaScriptEvaluation: true,
        suppressInsecureJavaScriptEnvironmentWarning: true,
        disableCSSFileLoading: true,
        fetch: { virtualServers: [{ url: 'https://example.test/', directory: root }] },
    } });
    t.after(() => browser.close());
    const tab = browser.newPage();
    await tab.goto(`https://example.test/${page}`);
    const { window } = tab.mainFrame;
    // goto resolves while the page's scripts may still be loading.
    if (window.document.readyState !== 'complete') await new Promise(resolve => window.addEventListener('load', resolve));
    return window.document;
}

const tabs = (doc, id) => doc.getElementById(id).closest('.example-tabs');
const tab = (doc, id, label) => [...tabs(doc, id).querySelectorAll('[role=tab]')].find(b => b.textContent === label);
const panel = (doc, id, label) => doc.getElementById(tab(doc, id, label).getAttribute('aria-controls'));

test('Read is selected on load', async t => {
    const doc = await open(t, 'example.html');
    for (const id of ['session', 'themed']) {
        assert.equal(tab(doc, id, 'Read').getAttribute('aria-selected'), 'true');
        assert.equal(tab(doc, id, 'Raw').getAttribute('aria-selected'), 'false');
        assert.ok(panel(doc, id, 'Read').contains(doc.getElementById(id)));
        assert.equal(panel(doc, id, 'Read').hidden, false);
        assert.equal(panel(doc, id, 'Raw').hidden, true);
    }
});

/** The lines of `file` from the one matching `first` to the one matching `last`, dedented, without the marker. */
function source(file, first, last) {
    const lines = read(file).split('\n');
    const start = lines.findIndex(l => l.includes(first));
    const end = lines.findIndex((l, i) => i >= start && l.includes(last));
    const indent = lines[start].match(/^ */)[0];
    return lines.slice(start, end + 1).map(l => l.replace(indent, '')).join('\n').replace(/ data-example-raw="[^"]*"/, '');
}

test('Raw shows the markup definition as text', async t => {
    const doc = await open(t, 'example.html');
    tab(doc, 'session', 'Raw').click();
    const raw = panel(doc, 'session', 'Raw');
    assert.equal(raw.hidden, false);
    assert.equal(panel(doc, 'session', 'Read').hidden, true);
    assert.ok(raw.textContent.includes(source('example.html', '<div id="session"', '</div>')));
    assert.ok(raw.textContent.includes('<script src="agentermynal.js" data-aterm-sessions="#session|#themed"></script>'));
    assert.ok(!raw.textContent.includes('data-example-raw'));
    assert.equal(raw.querySelector('pre').children.length, 0);
});

test('Raw shows the line data definition', async t => {
    const doc = await open(t, 'example-linedata.html');
    tab(doc, 'session', 'Raw').click();
    const raw = panel(doc, 'session', 'Raw').textContent;
    assert.ok(raw.includes('<div id="session" data-aterm-title="my-agent"></div>'));
    assert.ok(raw.includes(source('example-linedata.html', '<script data-example-raw', '</script>')));
});

test('Switching back to Read', async t => {
    const doc = await open(t, 'example.html');
    tab(doc, 'themed', 'Raw').click();
    assert.equal(tab(doc, 'themed', 'Raw').getAttribute('aria-selected'), 'true');
    tab(doc, 'themed', 'Read').click();
    assert.equal(tab(doc, 'themed', 'Read').getAttribute('aria-selected'), 'true');
    assert.equal(tab(doc, 'themed', 'Raw').getAttribute('aria-selected'), 'false');
    assert.equal(panel(doc, 'themed', 'Read').hidden, false);
    assert.equal(panel(doc, 'themed', 'Raw').hidden, true);
});
