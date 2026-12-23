---
name: competitor-analysis
description: "Study one competitor with AnotherSEOGuru market data: their organic footprint, the keywords and pages that bring them traffic, their links, and what the user can take from them."
---

# Competitor analysis

## Goal

Explain why a competitor wins in search and turn it into three concrete moves for the user's site.

## Steps

1. Confirm the competitor domain and the market. If unknown, use `find_serp_competitors` with the user's core keywords.
2. **Footprint (5 credits).** `get_domain_overview` for both the competitor and the user's domain: Domain Rating, organic traffic, keywords, top countries.
3. **Where their traffic comes from (3 credits).** `get_ranked_keywords` for the competitor. Group the rows by page and by topic.
4. **Gap.** Compare with the user's own queries (`get_performance` with `dimension` query, free). List topics the competitor wins where the user has no page or ranks below 20.
5. **Authority (3 credits).** `get_backlinks_overview` for the competitor. Note referring domains that would plausibly link to the user too (local press, associations, directories, partners).
6. **Live check (2 credits each).** `get_serp_results` for the two or three most valuable gap keywords.
7. **Moves.** Three recommendations, each with evidence, expected effect as a range and effort. Offer `create_task` for each.

## Rules

- Market traffic numbers are estimates; say so once.
- Do not copy competitor content. Recommend answering the searcher better.
