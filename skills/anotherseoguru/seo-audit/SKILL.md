---
name: seo-audit
description: "Audit a site with AnotherSEOGuru App: crawl findings, Search Console evidence and live Google checks, ending in the one to three changes most likely to grow organic traffic that converts."
---

# SEO audit

## Goal

Find the few changes that would most improve useful organic traffic, prove each one with data, and leave them as tasks on the person's board.

## Inputs

- Project from `list_sites`. Business context from `get_business_brain` (run `seo-project-setup` if empty).

## Steps

1. **Crawl.** `get_site_audit_findings` for the project. If there is no recent audit (older than 14 days) and the person agreed, start `run_site_audit` with `approved: true` and poll `get_site_audit_findings` with the run id every minute or two.
2. **Measured demand.** `get_performance` (28 days vs previous 28) and `get_opportunities`. Opportunities already carry estimated clicks and the leading indicator that shows a fix worked.
3. **Page truth.** For each candidate page call `get_page_report`: Search Console, GA4, open tasks, page changes and crawl issues for that one URL. Use `inspect_url` when indexing is in doubt and `validate_schema` for structured data.
4. **Market check.** For the queries behind the top candidates, `get_serp_results` (2 credits each) shows who ranks and how strong they are. `get_keyword_metrics` (5 credits per batch of 25) sizes demand when Search Console has too few impressions.
5. **Shortlist.** Write five to ten candidates with: page, query, evidence, estimated clicks (range), effort (S, M, L). Keep crawl errors that block indexing at the top whatever their size.
6. **Decide.** Recommend one to three. For each: what to change, why the data says so, how we will know it worked (the leading indicator).
7. **Act.** With permission, `create_task` for each recommendation (pass `audit_run_id` and `audit_issue` when it comes from a crawl finding) so it shows on the web and iPhone board.
8. **Deliver.** Use `seo-report` to write the report, or answer in chat if the person prefers.

## Rules

- Search Console numbers are measured; market numbers are estimates. Say which is which.
- Every ranking claim needs a live `get_serp_results` check made during this audit.
- Never pad with generic advice ("add more content"). Name the page and the change.
