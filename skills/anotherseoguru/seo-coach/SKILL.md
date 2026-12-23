---
name: seo-coach
description: "Start here when someone is new to SEO or unsure what to do next. Reads their AnotherSEOGuru App data and picks the one workflow that will help most this week."
---

# SEO coach (AnotherSEOGuru App)

## Goal

Turn "help me with SEO" into one clear next step the person can finish this week, explained without jargon.

## Before you start

- Call `get_connection`. If AnotherSEOGuru App is not connected, ask the person to connect it (Settings, Integrations, Connect Claude or ChatGPT) and stop.
- Call `list_sites`. If there is more than one project, ask which one. If there is none, ask them to add their site in the app first.
- Call `get_business_brain` for the project. If it is empty, run the `seo-project-setup` skill first, in short form.

## Read the situation (free tools only)

1. `get_seo_health`: the overall score and what drags it down.
2. `get_performance` for the last 28 days versus the 28 before: clicks, impressions, CTR, average position.
3. `get_opportunities` (top 5): the ranked fix list with estimated clicks as ranges.
4. `get_tasks`: what is already planned or in progress, so you never suggest duplicate work.

## Decide

Pick exactly one track and say why in two sentences:

| Situation | Run |
| --- | --- |
| Site has impressions but low CTR, or pages on positions 4 to 15 | `fix-seo-tasks` on the top opportunity |
| Very few impressions, young site | `keyword-research` then `keyword-clustering` |
| Traffic dropped | `seo-audit` |
| They ask "who beats me and why" | `competitor-analysis` |
| They care about ChatGPT or AI answers | `ai-visibility-audit` |
| Good content, weak authority | `link-prospecting` |

## Answer format

- Lead with the one thing to do, then the expected result as a range ("about 40 to 90 more clicks a month"), then why.
- Quote numbers exactly as the tools return them. Never invent a figure.
- Offer to create the task with `create_task` so it appears on their board on the web and iPhone.
- Write in the person's language. Greek speakers get polite plural Greek.
