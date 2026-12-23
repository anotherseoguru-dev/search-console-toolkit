---
name: seo-project-setup
description: "Save the business context (what they sell, who buys, goals, competitors, key pages) to the AnotherSEOGuru App Business Brain so every other SEO skill reuses it."
---

# SEO project setup

## Goal

A short Business Brain that every other skill reads first, so nobody asks the same questions twice.

## Steps

1. `list_sites` and confirm the project.
2. `get_business_brain`. Keep what is already there; only fill gaps.
3. Read the homepage and one or two key pages yourself. Draft answers before you ask, then confirm in one message:
   - What the business sells and in which places or countries.
   - Who the ideal customer is and what they search for.
   - The main goal of the site (calls, bookings, sales, leads).
   - Two to five competitors. If the person does not know, call `find_serp_competitors` with three to five of their core keywords (2 credits per keyword) and propose the domains that rank most often.
   - The five pages that matter most for revenue.
   - Brand terms (to separate brand from non-brand searches).
4. Save with `save_business_brain`. Replacing an existing brain needs `confirm: true`; say what changes first. Update brand terms and competitors with `update_project`.
5. Finish with one line: what was saved and which skill to run next (usually `seo-coach`).

## Rules

- Ask at most one message of questions. Infer the rest from the site.
- Never invent competitors or customers. Mark guesses as guesses.
