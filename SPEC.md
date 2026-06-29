# Weekly Report Tool — Specification

## Overview

A team-facing tool that collects updates from Slack and email, then generates a structured weekly report saved as Markdown, HTML, and PDF files.

---

## Problem Statement

Two pain points:
1. Collecting updates from team members (scattered across Slack and email)
2. Generating a structured, readable report from those updates

---

## User Stories

- As a report author, I want to pull updates from Slack channels and DMs so I don't have to manually copy messages.
- As a report author, I want to pull updates from email so I can capture updates sent via email.
- As a report author, I want the report organized by person and by project so it's easy to scan.
- As a report author, I want the report saved as Markdown, HTML, and PDF so I can share it in any context.
- As a team member, I want my updates attributed to me correctly in the report.

---

## Input Sources

### Slack
- Channels (specific channels to be configured)
- Direct messages
- Time window: last 7 days (configurable)

### Email
- IMAP inbox parsing
- Specific thread or address (configurable)
- Time window: last 7 days (configurable)

### Update Identification
- Time-based filtering (messages within the reporting window)
- Configurable keywords or labels to identify relevant messages (TBD — needs further definition)

---

## Output

### Report Structure
```
# Weekly Report — [Date Range]

## [Person Name]
### [Project Name]
- Update item
- Update item

### [Project Name]
- Update item
```

### File Formats
- `report.md` — Markdown
- `report.html` — HTML (generated from Markdown)
- `report.pdf` — PDF (generated from HTML via headless browser)

### Delivery
- Saved to local filesystem (no email/Slack distribution)

---

## Technical Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Language | JavaScript (Node.js) | User preference |
| Slack integration | `@slack/web-api` | Official Slack SDK |
| Email integration | `imap` + `mailparser` | Standard IMAP parsing |
| MD → HTML | `marked` | Lightweight, well-maintained |
| HTML → PDF | `puppeteer` | Reliable headless Chrome rendering |
| Config | `.env` file | Standard for secrets (API keys, credentials) |

---

## Project Structure

```
weekly-report/
├── src/
│   ├── collectors/
│   │   ├── slack.js      # Slack API: channels + DMs
│   │   └── email.js      # IMAP inbox parser
│   ├── generators/
│   │   ├── markdown.js   # Structure data → MD
│   │   ├── html.js       # MD → HTML
│   │   └── pdf.js        # HTML → PDF via puppeteer
│   ├── report.js         # Groups updates by person + project
│   └── index.js          # Orchestrator / entry point
├── config.js             # Loads and validates env config
├── package.json
└── .env                  # API keys, channel IDs, IMAP credentials (gitignored)
```

---

## Open Questions

1. How are updates identified as "weekly report updates" vs. regular messages? (keyword, label, channel convention, or just time window?)
2. How is person-to-project mapping determined? (manual config, inferred from message content, or AI-assisted?)
3. Should the tool run on a schedule (cron) or be triggered manually?
