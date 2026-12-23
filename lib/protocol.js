// Model Context Protocol over JSON-RPC. Serves the 2026-07-28 revision (version in every request) and the earlier
// ones that open with `initialize`, as the specification allows for a dual-era server.
import { ToolError } from './google.js';
import { checkArgs } from './tools.js';

const MODERN = ['2026-07-28'];
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const VERSION_KEY = 'io.modelcontextprotocol/protocolVersion';
const INSTRUCTIONS = 'Read-only Google Search Console data from the user\'s own Google access. Call list_properties first. Numbers are Google\'s; label anything you work out from them. Data is final about three days late. Query rows leave out searches Google hides, so use search_performance without dimensions for totals.';

export function createHandler({ info, tools, gsc, now = Date.now }) {
  const listed = tools.map(({ run: _run, ...definition }) => definition);
  const capabilities = { tools: {} };

  async function callTool(params) {
    const tool = tools.find((t) => t.name === params?.name);
    if (!tool) return { error: { code: -32602, message: `Unknown tool: ${params?.name}` } };
    try {
      const value = await tool.run(gsc, checkArgs(tool.inputSchema, params.arguments), now());
      return { result: { content: [{ type: 'text', text: JSON.stringify(value) }], structuredContent: value } };
    } catch (e) {
      const text = e instanceof ToolError ? e.message : 'Something went wrong while reading Search Console.';
      return { result: { content: [{ type: 'text', text }], isError: true } };
    }
  }

  async function answer({ method, params }, modern) {
    switch (method) {
      case 'initialize': {
        const asked = params?.protocolVersion;
        return { result: { protocolVersion: LEGACY.includes(asked) ? asked : LEGACY[0], capabilities, serverInfo: info, instructions: INSTRUCTIONS } };
      }
      case 'server/discover':
        return modern ? { result: { supportedVersions: [...MODERN, ...LEGACY], capabilities, instructions: INSTRUCTIONS, ttlMs: 3_600_000, cacheScope: 'public' } }
          : { error: { code: -32602, message: `Missing _meta["${VERSION_KEY}"].` } };
      case 'ping': return { result: {} };
      case 'tools/list': return { result: { tools: listed, ...(modern ? { ttlMs: 3_600_000, cacheScope: 'public' } : {}) } };
      case 'tools/call': return callTool(params);
      default: return { error: { code: -32601, message: `Method not found: ${method}` } };
    }
  }

  /** The reply to one message, or null for a notification. */
  return async function handle(message) {
    if (!message || typeof message !== 'object' || Array.isArray(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
      return { jsonrpc: '2.0', id: message?.id ?? null, error: { code: -32600, message: 'Invalid request' } };
    }
    if (message.id === undefined) return null;
    const reply = { jsonrpc: '2.0', id: message.id };
    const version = message.params?._meta?.[VERSION_KEY];
    if (version !== undefined && !MODERN.includes(version)) {
      return { ...reply, error: { code: -32022, message: 'Unsupported protocol version', data: { supported: [...MODERN, ...LEGACY], requested: version } } };
    }
    const modern = version !== undefined;
    const out = await answer(message, modern);
    if (modern && out.result) out.result = { resultType: 'complete', ...out.result, _meta: { 'io.modelcontextprotocol/serverInfo': info } };
    return { ...reply, ...out };
  };
}
