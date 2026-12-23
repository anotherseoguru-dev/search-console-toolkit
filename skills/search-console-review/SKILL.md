---
name: search-console-review
description: "Review a site with the Search Console toolkit: what changed, what is close to the top and what blocks pages, ending in at most three changes backed by Google's numbers. Use for questions such as why traffic dropped or what to fix next."
---

# Search Console review

## Goal

Find at most three changes likely to bring more useful clicks, each backed by numbers from Google.

## Steps

1. **Property.** `list_properties`. If more than one fits, ask which. Prefer the `sc-domain:` property, because it covers every subdomain.
2. **Direction.** `search_performance` without dimensions for 28 days. Say whether clicks went up or down and by how much. If the period includes a holiday or a season change, say that too.
3. **Where.** `traffic_changes` by `page`, then by `query`. Match the pages with the searches that moved. For each important loss decide which it is:
   - position got worse: a ranking problem
   - position held and impressions fell: less demand, or Google shows the page for fewer searches
   - position and impressions held and clicks fell: the result is less attractive, or something above it answers the search. Check `google_ai_performance`.
4. **Blocks.** `inspect_url` on up to five pages that lost the most. An indexing problem goes to the top of the list.
5. **Close to the top.** `almost_there`. Keep searches that match what the site sells or explains. Ignore the names of other companies.
6. **Split searches.** `competing_pages`. Open both pages before you suggest a merge.
7. **Read the pages.** Open each candidate page. Suggest a change only after you have seen the title, the headings and the answer it gives.

## Answer

Start with one sentence on the direction. Then at most three changes, each with the page, the search, the numbers, what to change and what to check after 28 days.

## Rules

- Quote Google's numbers with their period. Mark your own conclusions as conclusions.
- Do not promise clicks or positions.
- Do not add up rows by search and call it the total.
- If the data is too thin for a conclusion, say so and stop there.
