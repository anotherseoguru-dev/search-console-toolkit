---
name: ai-visibility-audit
description: "Check how the brand shows up in ChatGPT, Perplexity, Gemini and Google AI answers, find why competitors are cited instead, and plan changes that earn citations."
---

# AI visibility audit

## Goal

Know where AI assistants mention or cite the brand, where they cite competitors instead, and what to change.

## Steps

1. `get_ai_visibility_summary` for the project: tracked prompts, mention and citation rates, which assistants, which competitors appear.
2. `get_analytics` with the AI assistants report: real visits from ChatGPT, Perplexity, Claude, Gemini and Copilot.
3. For prompts where competitors are cited, look at the cited pages yourself. Note what they have that the user's page lacks: a direct answer in the first lines, comparison tables, prices, FAQs, schema, fresh dates, author expertise.
4. Check the user's matching page with `get_page_report` and `validate_schema`.
5. Recommend up to three changes per page, and offer `create_task` for each.

## Rules

- AI answers change between runs; treat one answer as a sample, not a ranking.
- Do not promise placement in AI answers. Explain what raises the odds.
