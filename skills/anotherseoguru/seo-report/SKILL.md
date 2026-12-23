---
name: seo-report
description: "Write a clear SEO report from AnotherSEOGuru App data for an owner or client: what happened, why, and the next three actions, saved as a working document."
---

# SEO report

## Goal

A report a business owner understands in two minutes.

## Structure

1. **Headline.** One sentence: the result and the period ("Clicks grew 18% in November, mostly from the Crete villas page").
2. **Numbers.** `get_performance` for the period vs the previous one: clicks, impressions, CTR, average position. Add `get_analytics` for visits, key events and revenue when GA4 is connected, and AI assistant referrals.
3. **What moved.** Top gaining and losing pages and queries, each with a likely reason (`list_page_changes`, `list_annotations` and completed tasks from `get_tasks` explain many moves).
4. **Wins delivered.** Completed tasks and their measured effect.
5. **AI visibility.** `get_ai_visibility_summary` when tracked.
6. **Next three actions.** From `get_opportunities`, with estimated clicks as ranges.

## Rules

- Measured numbers only in the headline. Estimates are labeled as estimates.
- Plain language, short paragraphs, no jargon without a one-line explanation.
- Save the draft with `save_seo_document` when the connection allows it; it never publishes. Otherwise return Markdown.
- Greek readers: polite plural, natural Greek, not a translation.
