import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { generateKeyPairSync, createVerify } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { movers, nearTop, sharedQueries, windows } from '../lib/analysis.js';
import { SearchConsole, assertion } from '../lib/google.js';
import { createHandler } from '../lib/protocol.js';
import { TOOLS, checkArgs } from '../lib/tools.js';

const NOW = Date.parse('2026-12-23T12:00:00Z');
const row = (keys, clicks, impressions = clicks * 10, position = 5) => ({ keys: [keys].flat(), clicks, impressions, ctr: 0.1, position });
const dir = mkdtempSync(join(tmpdir(), 'gsc-'));
after(() => rmSync(dir, { recursive: true }));
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const account = { type: 'service_account', client_email: 'a@b.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
const path = join(dir, 'key.json');
writeFileSync(path, JSON.stringify(account));

test('compares two finished periods of the same length', () => {
  assert.deepEqual(windows(NOW, 28), { current: { from: '2026-11-23', to: '2026-12-20' }, previous: { from: '2026-10-26', to: '2026-11-22' } });
});

test('finds what lost and what gained, new and gone rows included', () => {
  const m = movers([row('a', 5), row('new', 3), row('same', 2)], [row('a', 9), row('gone', 10), row('same', 2)], 10);
  assert.deepEqual(m.lost.map((r) => [r.key, r.clicks_change]), [['gone', -10], ['a', -4]]);
  assert.deepEqual(m.gained.map((r) => [r.key, r.position_before]), [['new', null]]);
});

test('keeps searches near the top that people see', () => {
  const rows = [row(['top', '/'], 9, 900, 1), row(['near', '/'], 1, 400, 8), row(['rare', '/'], 1, 5, 8), row(['far', '/'], 0, 900, 35)];
  assert.deepEqual(nearTop(rows, { from: 4, to: 20, minImpressions: 50, limit: 5 }).map((r) => r.query), ['near']);
});

test('reports a shared search only when the second page has a real share', () => {
  const rows = [row(['q', '/a'], 60), row(['q', '/b'], 40), row(['one', '/a'], 95), row(['one', '/b'], 5), row(['few', '/a'], 1), row(['few', '/b'], 1)];
  const out = sharedQueries(rows, { minClicks: 10, minShare: 0.2, limit: 5 });
  assert.deepEqual(out.map((s) => [s.query, s.pages.map((p) => p.share)]), [['q', [0.6, 0.4]]]);
});

test('signs a valid service account request for read-only access', () => {
  const [head, body, signature] = assertion(account, 1000).split('.');
  assert.ok(createVerify('RSA-SHA256').update(`${head}.${body}`).verify(publicKey, signature, 'base64url'));
  assert.equal(JSON.parse(Buffer.from(body, 'base64url')).scope, 'https://www.googleapis.com/auth/webmasters.readonly');
});

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
function google(answers) {
  const calls = [];
  const request = async (url, init) => {
    calls.push({ url: String(url), body: typeof init.body === 'string' ? JSON.parse(init.body) : null });
    return String(url).includes('oauth2') ? json({ access_token: 't', expires_in: 3600 }) : answers(calls.at(-1));
  };
  return { calls, gsc: new SearchConsole({ path, request, now: () => NOW }) };
}
const run = (gsc, name, args) => { const t = TOOLS.find((x) => x.name === name); return t.run(gsc, checkArgs(t.inputSchema, args), NOW); };

test('reads properties with one token and leaves unverified ones out', async () => {
  const { gsc, calls } = google(() => json({ siteEntry: [{ siteUrl: 'sc-domain:a.gr', permissionLevel: 'siteOwner' }, { siteUrl: 'https://b.gr/', permissionLevel: 'siteUnverifiedUser' }] }));
  assert.deepEqual((await run(gsc, 'list_properties', {})).properties.map((p) => p.property), ['sc-domain:a.gr']);
  await run(gsc, 'list_properties', {});
  assert.equal(calls.filter((c) => c.url.includes('oauth2')).length, 1);
});

test('gives totals against the period before, and filtered rows', async () => {
  const { gsc, calls } = google((c) => json({ rows: c.body.dimensions ? [row(['shoes'], 4)] : [{ clicks: c.body.endDate === '2026-12-20' ? 12 : 10, impressions: 100, ctr: 0.1, position: 4.44 }] }));
  const total = await run(gsc, 'search_performance', { property: 'sc-domain:a.gr' });
  assert.equal(total.clicks_change, 0.2);
  assert.equal(total.current.position, 4.4);
  const rows = await run(gsc, 'search_performance', { property: 'sc-domain:a.gr', dimensions: ['query'], country: 'GRC', page_contains: '/shop' });
  assert.equal(rows.rows[0].query, 'shoes');
  assert.deepEqual(calls.at(-1).body.dimensionFilterGroups[0].filters.map((f) => f.expression), ['/shop', 'grc']);
});

test('asks for AI data only from the day it exists, without a position', async () => {
  const { gsc, calls } = google(() => json({ rows: [{ keys: ['/a'], clicks: 1, impressions: 9, ctr: 0.1 }] }));
  const out = await run(gsc, 'google_ai_performance', { property: 'sc-domain:a.gr', days: 240 });
  assert.equal(calls.at(-1).body.startDate, '2026-05-18');
  assert.equal(calls.at(-1).body.scope, 'generativeAi');
  assert.ok(!('position' in out.rows[0]) && !('position' in out.total));
});

test('refuses bad arguments in plain words', () => {
  const schema = TOOLS.find((t) => t.name === 'search_performance').inputSchema;
  assert.throws(() => checkArgs(schema, {}), /property is required/);
  assert.throws(() => checkArgs(schema, { property: 'a', days: 0 }), /days is not valid.*1 to 240/);
  assert.throws(() => checkArgs(schema, { property: 'a', dimensions: ['nope'] }), /dimensions is not valid/);
  assert.throws(() => checkArgs(schema, { property: 'a', other: 1 }), /Unknown argument/);
});

test('speaks both protocol generations', async () => {
  const { gsc } = google(() => json({ error: { message: 'no access' } }, 403));
  const handle = createHandler({ info: { name: 'x', version: '1' }, tools: TOOLS, gsc, now: () => NOW });
  const meta = (v) => ({ _meta: { 'io.modelcontextprotocol/protocolVersion': v } });
  const ask = (method, params, id = 1) => handle({ jsonrpc: '2.0', id, method, params });
  assert.equal((await ask('initialize', { protocolVersion: '2025-06-18' })).result.protocolVersion, '2025-06-18');
  assert.equal(await handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  assert.ok((await ask('tools/list')).result.tools.every((t) => t.annotations.readOnlyHint && !t.run));
  const found = (await ask('server/discover', meta('2026-07-28'))).result;
  assert.equal(found.resultType, 'complete');
  assert.ok(found.supportedVersions.includes('2026-07-28') && found.cacheScope && found._meta);
  assert.equal((await ask('tools/list', meta('1900-01-01'))).error.code, -32022);
  const failed = (await ask('tools/call', { name: 'list_properties' })).result;
  assert.ok(failed.isError && failed.content[0].text.includes('no access'));
  assert.equal((await ask('nope')).error.code, -32601);
});

test('starts as a program and says what is missing without credentials', async () => {
  const child = spawn(process.execPath, [new URL('../server.js', import.meta.url).pathname], { env: { ...process.env, GSC_CREDENTIALS: join(dir, 'none.json') } });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stdin.write('{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25"}}\nnot json\n{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"list_properties"}}\n');
  child.stdin.end();
  await new Promise((done) => child.on('close', done));
  const replies = out.trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(replies.length, 3);
  assert.match(replies.find((r) => r.id === 2).result.content[0].text, /No readable Google credentials/);
});
