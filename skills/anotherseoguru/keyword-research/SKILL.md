---
name: keyword-research
description: "Find keywords worth targeting: real demand, realistic difficulty and a clear page to win them, using the project's Search Console data plus AnotherSEOGuru market data."
---

# Keyword research

## Goal

A short list of keywords the site can realistically win, each mapped to an existing page or a new page to create.

## Steps

1. Context: `list_sites`, `get_business_brain`. Market = the country the business sells in (two-letter code, e.g. `gr`).
2. **What already works (free).** `research_keywords` with the seed: queries the site already appears for, with impressions and position. These are the cheapest wins.
3. **Ideas (5 credits).** `get_keyword_ideas` for one or two seeds. Use questions for blog or FAQ content, commercial terms for service or product pages.
4. **Size the shortlist (5 credits per 25).** `get_keyword_metrics` for the 10 to 25 candidates: volume, difficulty, CPC, intent.
5. **Reality check (2 credits each).** For the top three to five, `get_serp_results`: if every result has far higher Domain Rating than the site (see `get_domain_overview` for the site itself), pick a longer, more specific variant instead.
6. **Map.** For each keyword: target page (existing URL or "new page"), intent, why the site can win.
7. **Save.** With permission, `add_tracked_keyword` for the chosen ones and `create_task` for new pages or rewrites.

## Rules

- Prefer keywords with buying intent close to what the business sells over big generic terms.
- Greek markets: check both accented and unaccented spellings; searchers often type without accents.
- Quote volumes and difficulty exactly. They are estimates, not traffic promises.
