/**
 * agentermynal.js
 * Animated agent TUI sessions (prompts, thinking, tool calls, responses) in
 * the browser, using async/await.
 * Based on termynal.js by Ines Montani.
 *
 * @author Ines Montani <ines@ines.io>
 * @license MIT
 */

'use strict';

/** Generate an agent session widget. */
class Agentermynal {
    /** Braille frames cycled by the thinking and tool spinners. */
    static SPINNER = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';

    /** Data-attribute prefix that agentermynal.css styles; its classes use `aterm-` too. */
    static ATTR = 'data-aterm';

    /**
     * Construct the widget's settings.
     * @param {(string|Node)=} container - Query selector or container element.
     * @param {Object=} options - Custom settings.
     * @param {number} options.startDelay - Delay before animation, in ms.
     * @param {number} options.typeDelay - Delay between each typed character, in ms.
     * @param {number} options.lineDelay - Delay between each line, in ms.
     * @param {number} options.wordDelay - Delay between each streamed response word, in ms.
     * @param {number} options.duration - How long thinking and tool spinners run, in ms.
     * @param {string} options.promptMarker - Marker in front of prompt lines, defaults to >.
     * @param {number} options.progressLength - Number of characters displayed as progress bar.
     * @param {string} options.progressChar – Character to use for progress bar, defaults to █.
     * @param {number} options.progressPercent - Max percent of progress.
     * @param {string} options.cursor – Character to use for cursor, defaults to ▋.
     * @param {Object[]} options.lineData - Dynamically loaded line data objects.
     * @param {boolean} options.noInit - Don't initialise the animation.
     * @throws {Error} When `container` is a selector that matches no element.
     */
    constructor(container = '#session', options = {}) {
        this.container = (typeof container === 'string') ? document.querySelector(container) : container;
        if (!this.container) throw new Error(`agentermynal: no element matches ${container}`);
        this.options = options;
        // Live query: `.matches` follows the user's setting; `_wait` reads it, so it is built once.
        this.reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
        this.startDelay = this._opt('startDelay', 600);
        this.typeDelay = this._opt('typeDelay', 90);
        this.lineDelay = this._opt('lineDelay', 1500);
        this.wordDelay = this._opt('wordDelay', 60);
        this.duration = this._opt('duration', 1200);
        this.promptMarker = this._opt('promptMarker', '>');
        this.progressLength = this._opt('progressLength', 40);
        this.progressChar = this._opt('progressChar', '█');
        this.progressPercent = this._opt('progressPercent', 100);
        this.cursor = this._opt('cursor', '▋');
        this.lineData = this.lineDataToElements(options.lineData || []);
        if (!options.noInit) this.init();
    }

    /**
     * Initialise the widget, get lines, clear container and start animation.
     * @returns {Promise} - Resolves when the animation is complete.
     */
    init() {
        // Set the marker first so the widget CSS applies before the container is measured.
        this.container.setAttribute(`${Agentermynal.ATTR}-session`, '');
        // Appends dynamically loaded lines to existing line elements.
        this.lines = [...this.container.querySelectorAll(`[${Agentermynal.ATTR}]`)].concat(this.lineData);

        /**
         * Calculates width and height of Agentermynal container.
         * If container is empty and lines are dynamically loaded, defaults to browser `auto` or CSS.
         */
        const containerStyle = getComputedStyle(this.container);
        this.container.style.width = containerStyle.width !== '0px' ?
            containerStyle.width : undefined;
        this.container.style.minHeight = containerStyle.height !== '0px' ?
            containerStyle.height : undefined;

        this.container.replaceChildren();
        return this.start();
    }

    /**
     * Start the animation and render the lines depending on their data attributes.
     */
    async start() {
        await this._wait(this.startDelay);

        for (let line of this.lines) {
            const type = line.getAttribute(Agentermynal.ATTR);

            if (type == 'input') await this.type(line);
            else if (type == 'prompt') await this.prompt(line);
            else if (type == 'progress') await this.progress(line);
            else if (type == 'response') await this.stream(line);
            else if (type == 'thinking') await this.thinking(line);
            else if (type == 'tool') await this.tool(line);
            else this.container.appendChild(line);

            await this._wait(this._lineOpt(line, 'lineDelay', 'delay'));
            line.removeAttribute(`${Agentermynal.ATTR}-cursor`);
        }
    }

    /**
     * Animate a typed line, with a cursor.
     * @param {Node} line - The line element to render.
     */
    async type(line) {
        line.setAttribute(`${Agentermynal.ATTR}-cursor`, this._lineOpt(line, 'cursor'));
        await this._reveal(line, [...line.textContent], this._lineOpt(line, 'typeDelay'));
    }

    /**
     * Animate a user prompt: typed out behind the prompt marker.
     * @param {Node} line - The line element to render.
     */
    async prompt(line) {
        line.setAttribute(`${Agentermynal.ATTR}-prompt`, this._lineOpt(line, 'promptMarker', 'prompt'));
        await this.type(line);
    }

    /**
     * Animate a response, streamed word by word with its whitespace kept.
     * @param {Node} line - The line element to render.
     */
    async stream(line) {
        const words = line.textContent.match(/\s*\S+|\s+$/g) || [];
        await this._reveal(line, words, this._lineOpt(line, 'wordDelay'));
    }

    /**
     * Animate a thinking line: spinner and label, then the thought text.
     * @param {Node} line - The line element to render.
     */
    async thinking(line) {
        const text = line.textContent;
        const [marker, label] = await this._spin(line, this._attr(line, 'label', 'Thinking…'));
        marker.textContent = '∴';
        if (text.trim()) label.textContent = text;
    }

    /**
     * Animate a tool call: `Name(args)` with a spinner, then its status and result.
     * @param {Node} line - The line element to render.
     */
    async tool(line) {
        const [marker] = await this._spin(line, `${this._attr(line, 'name', '')}(${line.textContent})`);
        const [glyph, status, label] = this._attr(line, 'status') === 'error'
            ? ['✗', 'aterm-error', 'failed'] : ['✓', 'aterm-ok', 'succeeded'];
        marker.textContent = glyph;
        marker.classList.add(status);
        // The final status is announced; only the spinner is decorative.
        marker.removeAttribute('aria-hidden');
        marker.setAttribute('role', 'img');
        marker.setAttribute('aria-label', label);

        const result = this._attr(line, 'result');
        if (result) line.appendChild(this._part('result', result));
    }

    /**
     * Animate a progress bar.
     * @param {Node} line - The line element to render.
     */
    async progress(line) {
        const chars = this._lineOpt(line, 'progressChar').repeat(this._lineOpt(line, 'progressLength'));
        const progressPercent = this._lineOpt(line, 'progressPercent');
        const delay = this._lineOpt(line, 'typeDelay');
        this._mount(line);

        for (let i = 1; i <= chars.length; i++) {
            await this._wait(delay);
            const percent = Math.round(i / chars.length * 100);
            if (percent > progressPercent) break;
            line.textContent = `${chars.slice(0, i)} ${percent}%`;
        }
    }

    /**
     * Empty a line and append it to the container.
     * @param {Node} line - The line element to render.
     * @returns {Node} - The line.
     */
    _mount(line) {
        line.textContent = '';
        return this.container.appendChild(line);
    }

    /**
     * Mount a line and add its text back one chunk per delay.
     * @param {Node} line - The line element to render.
     * @param {string[]} chunks - The line's text, split into the steps to show.
     * @param {number} delay - Delay before each chunk, in ms.
     */
    async _reveal(line, chunks, delay) {
        const text = this._mount(line).appendChild(document.createTextNode(''));
        for (let chunk of chunks) {
            await this._wait(delay);
            text.appendData(chunk);
        }
    }

    /**
     * Replace a line's content with a spinning marker and a label for the line's duration.
     * @param {Node} line - The line element to render.
     * @param {string} label - Text shown next to the spinner.
     * @returns {Element[]} - The marker and label elements.
     */
    async _spin(line, label) {
        const marker = this._part('marker', Agentermynal.SPINNER[0]);
        marker.setAttribute('aria-hidden', 'true');
        const labelEl = this._part('label', label);
        this._mount(line).append(marker, labelEl);

        let frame = 0;
        const timer = setInterval(() => {
            frame = (frame + 1) % Agentermynal.SPINNER.length;
            marker.textContent = Agentermynal.SPINNER[frame];
        }, 80);
        try {
            await this._wait(this._lineOpt(line, 'duration'));
        } finally {
            clearInterval(timer);
        }
        return [marker, labelEl];
    }

    /**
     * Create an internal line part.
     * @param {string} name - Part name, used as the `aterm-<name>` class.
     * @param {string} text - Text content.
     * @returns {Element}
     */
    _part(name, text) {
        const span = document.createElement('span');
        span.className = `aterm-${name}`;
        span.textContent = text;
        return span;
    }

    /**
     * Read a widget setting: the option, else the container attribute, else the fallback.
     * @param {string} name - Option name, also the attribute suffix.
     * @param {*} fallback - Default value.
     */
    _opt(name, fallback) {
        return this.options[name] ?? this._attr(this.container, name, fallback);
    }

    /**
     * Read a line setting: the line attribute, else the widget setting.
     * @param {Node} line - The line element.
     * @param {string} name - Widget setting name.
     * @param {string=} attr - Attribute suffix, when it differs from the name.
     */
    _lineOpt(line, name, attr = name) {
        return this._attr(line, attr, this[name]);
    }

    /**
     * Read a `data-aterm-<name>` attribute, as a number when the fallback is one.
     * @param {Element} el - Element to read from.
     * @param {string} name - Attribute suffix.
     * @param {*} fallback - Value when the attribute is absent or not a valid number.
     */
    _attr(el, name, fallback) {
        const value = el.getAttribute(`${Agentermynal.ATTR}-${name}`);
        if (value === null) return fallback;
        if (typeof fallback !== 'number') return value;
        return value.trim() !== '' && isFinite(value) ? Number(value) : fallback;
    }

    /**
     * Helper function for animation delays, called with `await`.
     * Skipped when the user prefers reduced motion, so the session renders at once.
     * @param {number} time - Timeout, in ms.
     */
    _wait(time) {
        if (this.reducedMotion?.matches) return Promise.resolve();
        return new Promise(resolve => setTimeout(resolve, time));
    }

    /**
     * Converts line data objects into line elements. Values are set as text
     * and attributes, never parsed as HTML.
     *
     * @param {Object[]} lineData - Dynamically loaded lines.
     * @returns {Element[]} - Array of line elements.
     */
    lineDataToElements(lineData) {
        return lineData.map(line => {
            const span = document.createElement('span');
            span.setAttribute(Agentermynal.ATTR, '');
            for (let [key, value] of Object.entries(line)) {
                if (value == null) continue;
                if (key === 'type') span.setAttribute(Agentermynal.ATTR, String(value));
                else if (key === 'value') span.textContent = String(value);
                else span.setAttribute(`${Agentermynal.ATTR}-${key}`, String(value));
            }
            return span;
        });
    }
}

/**
* HTML API: If current script has container(s) specified, initialise Agentermynal.
*/
globalThis.document?.currentScript?.getAttribute(`${Agentermynal.ATTR}-sessions`)
    ?.split('|').forEach(selector => {
        try { new Agentermynal(selector); } catch (e) { console.warn(e.message); }
    });

if (typeof module !== 'undefined') module.exports = Agentermynal;
