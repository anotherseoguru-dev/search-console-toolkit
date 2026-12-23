// Pure calculations on Search Analytics rows. No network, no guesses: only numbers Google returned.
const DAY = 86_400_000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

/** The last finished days (Google needs about three) and the same number of days before them. */
export function windows(now, days) {
  const end = now - 3 * DAY;
  return {
    current: { from: iso(end - (days - 1) * DAY), to: iso(end) },
    previous: { from: iso(end - (2 * days - 1) * DAY), to: iso(end - days * DAY) },
  };
}

const round = (n, digits) => Number(n.toFixed(digits));
export const change = (now, before) => (before ? round((now - before) / before, 3) : null);

/** One row with named dimensions. Position stays null where Google gives none. */
export function named(row, dimensions) {
  return {
    ...Object.fromEntries(dimensions.map((d, i) => [d, row.keys?.[i] ?? null])),
    clicks: row.clicks ?? 0, impressions: row.impressions ?? 0, ctr: round(row.ctr ?? 0, 4),
    position: typeof row.position === 'number' ? round(row.position, 1) : null,
  };
}

/** Totals of the whole property, from a query without dimensions. */
export const totals = (rows) => named(rows[0] ?? {}, []);

/** What gained and what lost the most clicks between two periods. */
export function movers(current, previous, limit) {
  const before = new Map(previous.map((r) => [r.keys[0], r]));
  const now = new Map(current.map((r) => [r.keys[0], r]));
  const all = [...new Set([...now.keys(), ...before.keys()])].map((key) => {
    const a = now.get(key), b = before.get(key);
    return {
      key, clicks: a?.clicks ?? 0, clicks_before: b?.clicks ?? 0, clicks_change: (a?.clicks ?? 0) - (b?.clicks ?? 0),
      impressions: a?.impressions ?? 0, impressions_before: b?.impressions ?? 0,
      position: a ? round(a.position, 1) : null, position_before: b ? round(b.position, 1) : null,
    };
  });
  const sorted = all.filter((r) => r.clicks_change).sort((a, b) => a.clicks_change - b.clicks_change);
  return {
    lost: sorted.filter((r) => r.clicks_change < 0).slice(0, limit),
    gained: sorted.filter((r) => r.clicks_change > 0).reverse().slice(0, limit),
  };
}

/** Searches just below the top results, most impressions first. */
export function nearTop(rows, { from, to, minImpressions, limit }) {
  return rows.filter((r) => r.position >= from && r.position <= to && r.impressions >= minImpressions)
    .sort((a, b) => b.impressions - a.impressions).slice(0, limit).map((r) => named(r, ['query', 'page']));
}

/**
 * Searches where two or more pages share the clicks. The second page must have a real share, so a stray impression
 * is not reported. Sharing is not always a problem: the pages need to be read before anything is merged.
 */
export function sharedQueries(rows, { minClicks, minShare, limit }) {
  const groups = new Map();
  for (const row of rows) groups.set(row.keys[0], [...(groups.get(row.keys[0]) ?? []), row]);
  const out = [];
  for (const [query, pages] of groups) {
    const clicks = pages.reduce((n, p) => n + p.clicks, 0);
    if (clicks < minClicks) continue;
    const real = pages.filter((p) => p.clicks / clicks >= minShare).sort((a, b) => b.clicks - a.clicks);
    if (real.length < 2) continue;
    out.push({ query, clicks, pages: real.map((p) => ({ page: p.keys[1], clicks: p.clicks, share: round(p.clicks / clicks, 2), position: round(p.position, 1) })) });
  }
  return out.sort((a, b) => b.clicks - a.clicks).slice(0, limit);
}
