#!/usr/bin/env node
// Google Search Console for MCP clients, over standard input and output. Nothing but JSON-RPC goes to stdout.
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { SearchConsole } from './lib/google.js';
import { createHandler } from './lib/protocol.js';
import { TOOLS } from './lib/tools.js';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const handle = createHandler({ info: { name: 'search-console', title: 'Google Search Console', version }, tools: TOOLS, gsc: new SearchConsole() });

createInterface({ input: process.stdin }).on('line', async (line) => {
  if (!line.trim()) return;
  let message;
  try { message = JSON.parse(line); } catch {
    process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`);
    return;
  }
  const reply = await handle(message);
  if (reply) process.stdout.write(`${JSON.stringify(reply)}\n`);
});
