# Search Console toolkit

Ask Claude, Cursor or any other MCP client about your Google Search Console. This toolkit has two parts:

- **A small MCP server** that runs on your computer and reads Search Console with your own Google access. It is read only, has no dependencies and sends your data to nobody but the AI assistant you use it with.
- **Skills**: written procedures an assistant follows, such as a search review that ends in three changes worth making.

Made by [AnotherSEOGuru](https://anotherseoguru.com). MIT licence.

## Tools

| Tool | What it answers |
| --- | --- |
| `list_properties` | Which sites can I read, and which YouTube, Instagram, TikTok or X profiles |
| `search_performance` | Clicks, impressions, click rate and position by search, page, country, device or day, with filters |
| `traffic_changes` | Which pages or searches lost and gained the most clicks |
| `almost_there` | Where do I already rank 4 to 20 with real impressions |
| `competing_pages` | Which searches are split between two or more of my pages |
| `google_ai_performance` | Clicks and impressions from Google's AI features, where Google reports them |
| `inspect_url` | Is this page indexed, and if not, why |

Every number comes from Google. The server adds only differences and shares, and never estimates.

## Set up

You need Node.js 20 or newer.

### 1. Get Google access

1. In [Google Cloud Console](https://console.cloud.google.com/) create a project and enable the **Google Search Console API**.
2. Create a **service account**, then a **JSON key** for it. Keep the file private: anyone who has it can read the same data.
3. In [Search Console](https://search.google.com/search-console) open **Settings > Users and permissions > Add user** and add the service account's email with **Restricted** access. Repeat for each site.

If Search Console answers that the email was not found, use your own Google login instead. Create an **OAuth client ID** of type Desktop app in the same project, download it and run:

```
gcloud auth application-default login --client-id-file=client.json --scopes=https://www.googleapis.com/auth/webmasters.readonly,https://www.googleapis.com/auth/cloud-platform
```

The server finds that login by itself. You can then leave `GSC_CREDENTIALS` out.

### 2. Get the server

```
git clone https://github.com/anotherseoguru-dev/search-console-toolkit.git
```

There is nothing to install or build.

### 3. Connect your assistant

Claude Code:

```
claude mcp add search-console -e GSC_CREDENTIALS=/path/to/key.json -- node /path/to/search-console-toolkit/server.js
```

Claude Desktop, Cursor and most other clients take this in their MCP settings:

```json
{
  "mcpServers": {
    "search-console": {
      "command": "node",
      "args": ["/path/to/search-console-toolkit/server.js"],
      "env": { "GSC_CREDENTIALS": "/path/to/key.json" }
    }
  }
}
```

Then ask: "Which pages lost the most clicks this month, and why?"

## Skills

Copy a folder from `skills/` to `~/.claude/skills/`.

- `search-console-review` works with this server alone.
- The skills in `skills/anotherseoguru/` use the hosted [AnotherSEOGuru connection](https://anotherseoguru.com/en/platform/mcp) for keyword data, site audits, tasks and reports.

## Good to know

- Google data is final about three days late, so every period ends three days ago.
- Google hides rare searches. Rows by search therefore add up to less than the totals.
- Google's AI features have no position and no data before 18 May 2026.
- `inspect_url` is limited by Google to 2,000 checks a day per property.

## Develop

`npm test` runs everything without a network. The server supports MCP 2026-07-28 and the earlier versions that start with `initialize`.

## Need the next step too?

This toolkit reads. [AnotherSEOGuru](https://anotherseoguru.com) adds ranked fixes, tasks, before and after checks, Bing, a WordPress plugin, a Chrome extension and apps. You can see your whole Search Console there for free.
