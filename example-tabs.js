/**
 * Read/Raw tabs for the example pages: Read shows the animation, Raw the definition that produced it.
 * Load with a plain <script> after the session elements and before agentermynal.js.
 * `data-example-raw="session themed"` shows an element in the Raw panel of each listed widget id.
 * Raw is serialized from the DOM, so keep each marked tag on one line and write newlines in attributes as `&#10;`.
 */
(() => {
    const style = document.createElement('style');
    style.textContent = `
        /* The width of .aterm, capped so a narrow page does not clip the widget. */
        .example-tabs { display: flex; flex-direction: column; gap: 8px; width: 750px; max-width: 100%; }
        .example-tabs [role=tablist] { display: flex; gap: 4px; }
        .example-tabs [role=tab] {
            font: 13px/1 system-ui, sans-serif; color: #9aa4b2; background: none;
            border: 1px solid #2c323a; border-radius: 4px; padding: 6px 12px; cursor: pointer;
        }
        .example-tabs [role=tab][aria-selected=true] { color: #e6e9ee; background: #252a31; }
        .example-tabs pre {
            margin: 0; padding: 16px; overflow: auto; white-space: pre;
            font: 13px/1.5 ui-monospace, monospace; color: #e6e9ee; background: #1c2026; border-radius: 4px;
        }`;
    document.head.append(style);

    const pres = {};
    /** Move marked elements' source, as written in the page, into their widgets' Raw text. */
    function capture() {
        for (const el of document.querySelectorAll('[data-example-raw]')) {
            const ids = el.dataset.exampleRaw.match(/\S+/g) ?? [];
            el.removeAttribute('data-example-raw');
            const clone = el.cloneNode(true);
            // outerHTML writes empty attributes as `=""` and newlines in attributes literally; undo both.
            for (const node of [clone, ...clone.querySelectorAll('*')])
                for (const attr of node.attributes) attr.value = attr.value.replaceAll('\n', '\uE000') || '\uE001';
            const html = clone.outerHTML.replaceAll('="\uE001"', '').replaceAll('\uE000', '&#10;');
            // The closing tag sits at the element's own indent.
            const indent = html.slice(html.lastIndexOf('\n') + 1).match(/^[ \t]*/)[0];
            const text = html.split('\n').map(line => line.startsWith(indent) ? line.slice(indent.length) : line).join('\n');
            for (const id of ids) {
                const pre = pres[id] ??= Object.assign(document.createElement('pre'), { tabIndex: 0 });
                pre.textContent += (pre.textContent && '\n\n') + text;
            }
        }
    }
    // Before agentermynal.js clears the sessions.
    capture();

    for (const id in pres) {
        const session = document.getElementById(id);
        const wrapper = document.createElement('div');
        wrapper.className = 'example-tabs';
        const tablist = document.createElement('div');
        tablist.setAttribute('role', 'tablist');
        wrapper.append(tablist);
        session.replaceWith(wrapper);

        for (const [label, content] of [['Read', session], ['Raw', pres[id]]]) {
            const panel = document.createElement('div');
            panel.setAttribute('role', 'tabpanel');
            panel.id = `${id}-${label.toLowerCase()}`;
            panel.hidden = label !== 'Read';
            panel.append(content);
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('role', 'tab');
            button.id = `${panel.id}-tab`;
            button.textContent = label;
            button.setAttribute('aria-controls', panel.id);
            button.setAttribute('aria-selected', String(label === 'Read'));
            panel.setAttribute('aria-labelledby', button.id);
            tablist.append(button);
            wrapper.append(panel);
        }
    }

    document.addEventListener('click', event => {
        const button = event.target.closest('.example-tabs [role=tab]');
        if (!button) return;
        // The starting <script> tags come after this helper; by the first click the page is parsed.
        capture();
        for (const tab of button.parentElement.children) {
            const selected = tab === button;
            tab.setAttribute('aria-selected', String(selected));
            document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
        }
    });
})();
