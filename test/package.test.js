const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('packed tarball lists only shipped files', () => {
    // npm 11 returns an array, npm 12 an object keyed by package name.
    const [pack] = Object.values(JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8' })));
    const files = pack.files.map(f => f.path).sort();
    assert.deepEqual(files, ['CHANGELOG.md', 'LICENSE', 'README.md', 'agentermynal.css', 'agentermynal.js', 'package.json']);
});

test('package has no runtime dependencies', () => {
    const { dependencies = {} } = JSON.parse(read('package.json'));
    assert.deepEqual(dependencies, {});
});

test('docs demo symlinks resolve and include the shipped files', () => {
    const dir = path.join(root, 'docs', 'demo');
    const names = fs.readdirSync(dir);
    for (const name of ['agentermynal.css', 'agentermynal.js']) assert.ok(names.includes(name), `docs/demo/${name} is missing`);
    // existsSync follows symlinks, so a dangling one is false.
    for (const name of names) {
        assert.ok(fs.lstatSync(path.join(dir, name)).isSymbolicLink(), `docs/demo/${name} is not a symlink`);
        assert.ok(fs.existsSync(path.join(dir, name)), `docs/demo/${name} is a dangling symlink`);
    }
});

test('attribution is kept', () => {
    const license = read('LICENSE');
    assert.match(license, /Ines Montani/);
    assert.match(license, /Maximilian Wolf/);
    const readme = read('README.md');
    assert.match(readme, /termynal\.js/);
    assert.match(readme, /Ines Montani/);
    assert.ok(readme.includes('https://github.com/ines/termynal'));
});
