// Run with: node tests/cblog.test.mjs
// Checks the JS port of scripts/parse_cblog.py against the Python output, and checks that the
// MySiren commands in js/pages/submit.js match the two fenced blocks in CLAUDE.md.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (...parts) => path.join(root, ...parts);
const fixturePath = p('tests/fixtures/mysiren-log-xiaomi-2026-12-02.txt');
const alertsPath = p('data/alerts.json');

const { parse, markKnown } = await import(pathToFileURL(p('js/cblog.js')).href);
const { CMD_WINDOWS, CMD_MAC, CMD_LINUX } = await import(pathToFileURL(p('js/pages/submit.js')).href);

// Python stdout is captured as UTF-8. Try the usual launchers in turn (Windows has python3 stubs).
function runPython(args) {
  const env = { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' };
  const candidates = [['python3', []], ['python', []], ['py', ['-3']]];
  let lastErr;
  for (const [cmd, pre] of candidates) {
    try {
      return execFileSync(cmd, [...pre, p('scripts/parse_cblog.py'), ...args], {
        env, encoding: 'utf8', cwd: root, maxBuffer: 1 << 24,
      });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

// Python's text-mode read turns \r\n into \n, so the JS side gets the same text.
const text = readFileSync(fixturePath, 'utf8').replace(/\r\n?/g, '\n');

// 1. Shape checks on the fixture
const parsed = parse(text);
assert.equal(parsed.messages.length, 4, 'expected 4 messages');
assert.deepEqual(parsed.messages.map((m) => m.message_code), [148, 148, 153, 154], 'message codes');
assert.deepEqual(parsed.messages.map((m) => m.cbs_message_id), [4380, 4393, 4380, 4370], 'channels');
assert.deepEqual(parsed.header.network, ['CMLink'], 'network "CMLink," should parse to ["CMLink"]');
assert.equal(parsed.complete, true, 'fixture ends with END');
console.log('ok: fixture shape (4 messages, codes, channels, network)');

// 2. Full parse result equals the Python reference output
const pyJson = JSON.parse(runPython([fixturePath, '--json']));
assert.deepStrictEqual(parsed, pyJson, 'parse() differs from parse_cblog.py --json');
console.log('ok: parse() deep-equals scripts/parse_cblog.py --json');

// 3. markKnown equals the Python --diff output
const alerts = JSON.parse(readFileSync(alertsPath, 'utf8')).alerts;
const pyDiff = JSON.parse(runPython([fixturePath, '--json', '--diff', alertsPath]));
assert.deepStrictEqual(markKnown(parse(text), alerts), pyDiff, 'markKnown() differs from --diff output');
console.log('ok: markKnown() deep-equals parse_cblog.py --json --diff');

// 4. Commands on the Submit page match CLAUDE.md byte for byte
const claude = readFileSync(p('CLAUDE.md'), 'utf8').replace(/\r\n?/g, '\n');
const section = claude.slice(claude.indexOf('## The MySiren command'));
const blocks = [...section.matchAll(/```\n([\s\S]*?)\n```/g)].map((m) => m[1]);
assert.ok(blocks.length >= 2, 'CLAUDE.md should hold the two MySiren command blocks');
assert.equal(CMD_WINDOWS, blocks[0], 'CMD_WINDOWS differs from CLAUDE.md');
assert.equal(CMD_MAC, blocks[1], 'CMD_MAC differs from CLAUDE.md');
assert.equal(CMD_LINUX, blocks[1].replace('pbcopy', 'xclip -selection clipboard'), 'CMD_LINUX');
assert.ok(!CMD_LINUX.includes('pbcopy'), 'CMD_LINUX still mentions pbcopy');
console.log('ok: submit.js commands match CLAUDE.md');

// 5. Small edge cases
const crlf = parse(text.replace(/\n/g, '\r\n'));
assert.deepStrictEqual(crlf, parsed, 'CRLF input should parse the same as LF');
const empty = parse('');
assert.equal(empty.format, 'raw dumpsys');
assert.equal(empty.complete, true);
assert.equal(empty.messages.length, 0);
const truncated = parse(text.replace(/END\n?$/, ''));
assert.equal(truncated.complete, false, 'missing END should be flagged incomplete');
console.log('ok: edge cases (CRLF, empty, truncated)');

console.log('All cblog tests passed.');
