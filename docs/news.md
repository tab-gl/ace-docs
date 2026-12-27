---
title: "News"
description: "Announcements from The Ace Base: product updates, documentation changes and notices."
---

# News

Announcements from The Ace Base — product updates, new documentation and notices.

<NewsFeed />

## Follow the feed

The announcements are published through a small public JSON endpoint, so a reader or a script can follow them without opening this page:

```http
GET https://docs.ace-base.cc/api/news
```

The response is `{ "items": [ { "id", "title", "body", "url", "pinned", "publishedAt", "updatedAt" } ] }`, with pinned announcements first and then the newest. The same list is available in [llms.txt](/llms.txt) for AI assistants.
