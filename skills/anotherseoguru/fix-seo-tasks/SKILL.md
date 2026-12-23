---
name: fix-seo-tasks
description: "Work through AnotherSEOGuru App SEO tasks in a real repository or CMS: read the brief, make the smallest correct change, ship it and mark it done so the before/after measurement starts."
---

# Fix SEO tasks

## Goal

Ship fixes from the task board, one at a time, with proof.

## Steps

1. `get_agent_task_inbox` for tasks sent to this connection; otherwise `get_tasks` and pick the highest impact open task with the person.
2. `get_task_brief` for the task: the page, the problem, the evidence and the leading indicator.
3. `start_task` when you begin.
4. Inspect the real code or CMS. Make the smallest change that resolves the brief (title, meta description, heading, internal link, schema, redirect, content section). Use `validate_schema` for JSON-LD.
5. Record findings or blockers with `add_task_note`.
6. After the change is live (deployed, published), call `complete_task` with a summary and the URLs changed. This starts the before/after measurement, so never complete a task that is not live.
7. When pages changed, `submit_indexnow_urls` tells Bing and other IndexNow engines right away (free).

## Rules

- One task, one focused change. Do not rewrite pages beyond the brief.
- If the brief is wrong for this site, say so with `add_task_note` instead of forcing it.
