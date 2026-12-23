import { ToolError } from './google.js';
import { change, movers, named, nearTop, sharedQueries, totals, windows } from './analysis.js';

const DIMENSIONS = ['query', 'page', 'country', 'device', 'date', 'searchAppearance'];
/** Google's AI features have no data before this day. */
const AI_FROM = '2026-05-18';
const ROWS = 25_000;

const property = { type: 'string', description: 'Property exactly as list_properties returns it, such as sc-domain:example.com.' };
const days = { type: 'integer', minimum: 1, maximum: 240, default: 28, description: 'Days in the period. It ends three days ago, when Google data is final.' };
const limit = (n) => ({ type: 'integer', minimum: 1, maximum: 500, default: n, description: 'Rows to return.' });
const tool = (name, title, description, properties, required, run) => ({
  name, title, description, run,
  inputSchema: { type: 'object', properties, required, additionalProperties: false },
  annotations: { title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
});
const range = (w) => ({ startDate: w.from, endDate: w.to });

export const TOOLS = [
  tool('list_properties', 'List Search Console properties',
    'Every property these credentials can read: websites and the YouTube, Instagram, TikTok or X profiles Google reports on. Start here.',
    {}, [], async (gsc) => ({ properties: await gsc.properties() })),

  tool('search_performance', 'Search performance',
    'Clicks, impressions, click rate and average position, grouped by any dimensions and filtered. Without dimensions it returns the totals of the property next to the period before. Rows grouped by query leave out the searches Google hides for privacy, so they do not add up to the totals.',
    {
      property, days,
      dimensions: { type: 'array', items: { type: 'string', enum: DIMENSIONS }, maxItems: 3, default: [], description: 'How to group the rows.' },
      query_contains: { type: 'string', description: 'Only searches that contain this text.' },
      page_contains: { type: 'string', description: 'Only page addresses that contain this text.' },
      country: { type: 'string', description: 'Three-letter country code, such as grc.' },
      device: { type: 'string', enum: ['DESKTOP', 'MOBILE', 'TABLET'] },
      limit: limit(50),
    }, ['property'], async (gsc, a, now) => {
      const w = windows(now, a.days);
      const filters = [
        a.query_contains && { dimension: 'query', operator: 'contains', expression: a.query_contains },
        a.page_contains && { dimension: 'page', operator: 'contains', expression: a.page_contains },
        a.country && { dimension: 'country', operator: 'equals', expression: a.country.toLowerCase() },
        a.device && { dimension: 'device', operator: 'equals', expression: a.device },
      ].filter(Boolean);
      const base = filters.length ? { dimensionFilterGroups: [{ groupType: 'and', filters }] } : {};
      if (a.dimensions.length) {
        const rows = await gsc.query(a.property, { ...range(w.current), ...base, dimensions: a.dimensions, rowLimit: a.limit });
        return { period: w.current, rows: rows.map((r) => named(r, a.dimensions)) };
      }
      const [now_, before] = (await Promise.all([gsc.query(a.property, { ...range(w.current), ...base }), gsc.query(a.property, { ...range(w.previous), ...base })])).map(totals);
      return { period: w.current, previous_period: w.previous, current: now_, previous: before, clicks_change: change(now_.clicks, before.clicks), impressions_change: change(now_.impressions, before.impressions) };
    }),

  tool('traffic_changes', 'What gained and lost clicks',
    'The searches or pages that lost and gained the most clicks against the period of the same length before. Use it first when traffic dropped. A drop in clicks with steady position points to demand or the look of the results, a worse position points to ranking.',
    { property, days, by: { type: 'string', enum: ['page', 'query'], default: 'page', description: 'Compare pages or searches.' }, limit: limit(20) }, ['property'],
    async (gsc, a, now) => {
      const w = windows(now, a.days);
      const read = (r) => gsc.query(a.property, { ...range(r), dimensions: [a.by], rowLimit: ROWS });
      const [current, previous] = await Promise.all([read(w.current), read(w.previous)]);
      return { period: w.current, previous_period: w.previous, by: a.by, ...movers(current, previous, a.limit), ...(current.length === ROWS || previous.length === ROWS ? { note: 'Google returned its maximum of rows, so small pages or searches may be missing.' } : {}) };
    }),

  tool('almost_there', 'Searches close to the top',
    'Searches where a page already ranks in positions 4 to 20 and people see it, most impressions first. These are usually the cheapest gains: improve the page that ranks before you write a new one.',
    { property, days, min_impressions: { type: 'integer', minimum: 1, default: 50, description: 'Leave out searches with fewer impressions.' }, limit: limit(30) }, ['property'],
    async (gsc, a, now) => {
      const w = windows(now, a.days);
      const rows = await gsc.query(a.property, { ...range(w.current), dimensions: ['query', 'page'], rowLimit: ROWS });
      return { period: w.current, rows: nearTop(rows, { from: 4, to: 20, minImpressions: a.min_impressions, limit: a.limit }) };
    }),

  tool('competing_pages', 'Pages that share a search',
    'Searches where two or more pages of the site split the clicks. Read the pages before you merge anything: two pages with different purposes can both deserve to rank.',
    { property, days, min_clicks: { type: 'integer', minimum: 1, default: 10, description: 'Leave out searches with fewer clicks.' }, limit: limit(20) }, ['property'],
    async (gsc, a, now) => {
      const w = windows(now, a.days);
      const rows = await gsc.query(a.property, { ...range(w.current), dimensions: ['query', 'page'], rowLimit: ROWS });
      return { period: w.current, searches: sharedQueries(rows, { minClicks: a.min_clicks, minShare: 0.2, limit: a.limit }) };
    }),

  tool('google_ai_performance', 'Clicks from Google AI features',
    `Clicks and impressions from Google's AI features in Search, per page or per day. Google reports no position here and nothing before ${AI_FROM}. Not every property has this report.`,
    { property, days, by: { type: 'string', enum: ['page', 'date'], default: 'page' }, limit: limit(50) }, ['property'],
    async (gsc, a, now) => {
      const w = windows(now, a.days).current;
      const period = { from: w.from < AI_FROM ? AI_FROM : w.from, to: w.to };
      const read = (dimensions, rowLimit) => gsc.query(a.property, { ...range(period), type: 'web', scope: 'generativeAi', ...(dimensions.length ? { dimensions, rowLimit } : {}) });
      const [all, rows] = await Promise.all([read([]), read([a.by], a.limit)]);
      const bare = ({ position: _none, ...row }) => row;
      return { period, total: bare(totals(all)), rows: rows.map((r) => bare(named(r, [a.by]))) };
    }),

  tool('inspect_url', 'Google index status of a page',
    'What Google knows about one page: indexed or not and why, last crawl, the canonical address Google chose, and rich results. Google allows 2,000 checks a day per property.',
    { property, url: { type: 'string', description: 'Full page address inside the property.' } }, ['property', 'url'],
    async (gsc, a) => {
      const result = await gsc.inspect(a.property, a.url);
      if (!result) throw new ToolError('Google returned nothing for this page.');
      const i = result.indexStatusResult ?? {};
      return {
        url: a.url, verdict: i.verdict ?? null, coverage: i.coverageState ?? null, last_crawl: i.lastCrawlTime ?? null, crawled_as: i.crawledAs ?? null,
        robots_txt: i.robotsTxtState ?? null, indexing: i.indexingState ?? null, fetch: i.pageFetchState ?? null,
        google_canonical: i.googleCanonical ?? null, user_canonical: i.userCanonical ?? null, sitemaps: i.sitemap ?? [], linked_from: i.referringUrls ?? [],
        rich_results: result.richResultsResult?.verdict ?? null, report: result.inspectionResultLink ?? null,
      };
    }),
];

/** Fills defaults and refuses anything the schema does not allow, in words the assistant can act on. */
export function checkArgs(schema, input) {
  const args = input ?? {};
  if (typeof args !== 'object' || Array.isArray(args)) throw new ToolError('Arguments must be an object.');
  for (const key of Object.keys(args)) if (!schema.properties[key]) throw new ToolError(`Unknown argument: ${key}.`);
  const out = {};
  for (const [key, rule] of Object.entries(schema.properties)) {
    const value = args[key] ?? rule.default;
    if (value === undefined) {
      if (schema.required.includes(key)) throw new ToolError(`${key} is required.`);
      continue;
    }
    const one = (v, r) => (r.type === 'integer' ? Number.isInteger(v) && v >= (r.minimum ?? -Infinity) && v <= (r.maximum ?? Infinity) : typeof v === 'string' && v.length > 0 && (!r.enum || r.enum.includes(v)));
    const good = rule.type === 'array' ? Array.isArray(value) && value.length <= rule.maxItems && value.every((v) => one(v, rule.items)) : one(value, rule);
    if (!good) throw new ToolError(`${key} is not valid.${rule.enum ? ` Use one of: ${rule.enum.join(', ')}.` : rule.maximum ? ` Use a whole number from ${rule.minimum} to ${rule.maximum}.` : ''}`);
    out[key] = value;
  }
  return out;
}
