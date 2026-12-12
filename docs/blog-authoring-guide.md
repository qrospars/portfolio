# Blog authoring guide

This guide governs all blog posts in `src/content/blog/`. It extends [`docs/portfolio-content-guide.md`](portfolio-content-guide.md) for long-form writing and AI-assisted drafting. Every post must follow both documents.

## Editorial standard

- **Positioning hierarchy:** People first, commercial outcomes second, then AI, data, product, research, and visual craft as the means to deliver both.
- **Voice:** First person (`I` for Quentin's work, `we` only for genuine team work). Plain English, warm through specific detail, honest about constraints, surprises, and trade-offs.
- **Prohibited patterns:**
  - Never use em dashes (`—`). Restructure the sentence or use a comma.
  - Never use hype or press-release words (`impactful`, `meaningful`, `game-changer`, `quick win`, `unlocking`, `leveraging`, `seamless`).
  - Never use AI-obvious filler (`Certainly`, `In today's fast-paced world`, `Let's dive in`, `In conclusion`).
  - Never use question titles or imperative/fragment one-liners.
  - Never invent facts, metrics, dates, client names, or outcomes. Ask Quentin for missing inputs before drafting.
- **Confidentiality:** Describe commercial clients by sector unless Quentin explicitly approves naming them. Never publish budgets, pricing, internal person names, or confidential implementation details.

## Target SEO topics and content pillars

Future posts should naturally connect to Quentin's verified practice areas (using plain language, never keyword stuffing):

- **AI and applied AI tooling:** AI agents, internal AI tools, practical LLM workflows, and how teams adopt AI without losing clarity.
- **UX personalisation / UX personalization and CRO:** Personalisation strategy, UX optimisation, experimentation, and connecting user needs to commercial outcomes.
- **Product and user research:** Product craft, discovery, HCI/user research, and translating research into product decisions.
- **Data strategy and activation:** Customer data platforms (CDPs), data foundations, KPI frameworks, and connected reporting.
- **Creative technology and visual craft:** Data visualization, generative art, and expressive web engineering.

## Frontmatter schema

Files live in `src/content/blog/<slug>.mdx` (or `.md`). The `<slug>` becomes the public URL `/portfolio/blog/<slug>/`.

```yaml
---
title: "Customer Journey Foundation in Practice"
seoTitle: "Customer Journey Foundation in Practice | Quentin Rospars" # optional
description: "How a shared customer journey model helped a product team align research and activation."
publishedAt: 2026-04-15
updatedAt: 2026-04-20 # optional
disciplines:
  - userResearch
  - dataStrategy
tags:
  - customer-journey
  - product-craft
cover: "../../assets/blog/example/cover.png" # optional
coverAlt: "Annotated customer journey map showing three decision stages." # required if cover is set
draft: true
canonicalUrl: "https://example.com/original-post" # optional, for cross-posts
keyTakeaways: # optional, 2-4 concise plain-text points
  - "Shared definitions matter more than tool selection."
  - "Start with one real decision bottleneck before scaling."
faq: # optional, emits FAQPage structured data when present
  - question: "When should a team map a customer journey?"
    answer: "When product, data, and marketing teams are optimizing conflicting metrics."
---
```

Allowed `disciplines` keys are defined centrally in [`src/config/disciplines.ts`](../src/config/disciplines.ts).

## AI-assisted drafting workflow

1. **Gather verified inputs first.** Collect the problem or question, Quentin's specific role, key constraint or surprise, outcome or learning, and any client anonymisation rules before writing a draft.
2. **Start with `draft: true`.** Never publish a post (`draft: false`) without Quentin's explicit review and approval.
3. **Draft structure:**
   - Open with the tension, question, or constraint rather than a generic summary.
   - Keep paragraphs short and scannable with clear `##` headings.
   - Include at least one concrete example, decision, or trade-off.
   - End forward-looking with what the work taught or points to.
4. **Media:** Place local images in `src/assets/blog/<slug>/` so Astro processes them. Every visual needs meaningful `coverAlt` or `alt` text.

## Pre-publish SEO and editorial checklist

- [ ] `title` is title case, stable, and not a question.
- [ ] `description` is one plain present-tense sentence (roughly 120 to 160 characters) with no hype or fragments.
- [ ] `publishedAt` is accurate; `updatedAt` is set only if materially revised.
- [ ] Zero em dashes (`—`), zero banned hype words, zero invented metrics or dates.
- [ ] Client names and details respect confidentiality rules.
- [ ] `coverAlt` is present and descriptive if `cover` is set.
- [ ] `draft: false` is set only after Quentin approves the final copy.
- [ ] `npm run check`, `npm test`, and `npm run build` pass.
