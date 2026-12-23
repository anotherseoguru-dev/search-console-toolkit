---
name: keyword-clustering
description: "Group a keyword list into pages: one page per search intent, with a primary keyword, supporting keywords and the URL that should own each group."
---

# Keyword clustering

## Goal

Turn a flat keyword list into a page plan with no two pages competing for the same search.

## Steps

1. Collect keywords: from the person, `research_keywords`, `get_keyword_ideas`, or `list_keyword_groups` and `list_keyword_collections` saved in the app.
2. Sizes: `get_keyword_metrics` (5 credits per 25) for volume, difficulty and intent.
3. Cluster by intent first, wording second. Two keywords belong together when the same page would satisfy both searchers. When unsure, compare `get_serp_results` (2 credits each): if most of the top 10 URLs are shared, it is one page.
4. For each cluster: primary keyword (highest volume with matching intent), supporting keywords, page type (service, product, category, guide, FAQ, location), owning URL. Use `get_performance` by page to find the URL that already gets impressions for those queries.
5. Flag cannibalization: two of the site's URLs getting impressions for the same cluster.
6. Output a table, then offer `create_task` for new pages and merges.
