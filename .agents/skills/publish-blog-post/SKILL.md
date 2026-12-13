---
name: publish-blog-post
description: >-
  Use this skill when Quentin asks to brainstorm, draft, illustrate, or publish
  a new blog post in his portfolio. Enforces his Medium-derived writing voice,
  ~5-minute target length, verified sourcing, generative art covers, 2x editorial
  diagrams, SEO checks, and dev-cache refresh.
---

# Publish a Blog Post

Follow [`docs/blog-authoring-guide.md`](../../../docs/blog-authoring-guide.md) and [`docs/portfolio-content-guide.md`](../../../docs/portfolio-content-guide.md) on every post.

## Steps

1. **Gather verified inputs and inspiration**
   - When brainstorming, check Quentin's non-confidential notes in `C:\Users\qrospars\Documents\Sync\Notes` and `C:\Users\qrospars\OneDrive\Obsidian\Zettelkasten` alongside any LinkedIn posts or prompts he shares.
   - Ask Quentin for any missing core tension, real example, or `draft` state. Never invent metrics, dates, or client names.
   - For research-backed claims, run `search_web` and cite primary sources (peer-reviewed DOIs, Nielsen Norman Group, arXiv, etc.) with direct markdown links.

2. **Match Quentin's voice and length**
   - Target a **~5-minute read** (~850–1,200 words in `computeReadingTime()`), opening from a concrete friction or question, walking through the reasoning step-by-step in first person, and ending with practical caveats.
   - Use declarative titles (never question titles), zero em dashes (`—`), and zero AI-hype filler.

3. **Create generative covers and 2× editorial diagrams**
   - Store assets under `src/assets/work/blog/<slug>/` so Astro's image pipeline processes them. Keep temporary generator scripts in scratch/temp directories, never in the repo.
   - **Cover (`cover.jpg`, `1600×900`, zero text):** Render deterministic, seeded Canvas 2D generative art in headless Playwright Chromium using the portfolio palette (`#F8F5EF` paper, `#141619` ink, `#5C5B57` slate, `#D45B42` coral), tactile paper grain, and 35–55% quiet rest space.
   - **Inline diagrams (2 per post, `2400×1350` 2× `.png`):** Render Swiss/Tufte-style editorial graphics in Playwright Chromium with serif/sans/mono typography and hairline rules, embed via `ProjectImage` with meaningful `alt` and `caption`, and visually inspect rendered outputs with `read_file` to catch clipping or overlap.

4. **Verify build, SEO, and live preview**
   - Run `npm run check`, `npm test`, and `npm run build` sequentially.
   - Confirm the built HTML emits `og:type="article"`, `og:image:alt`, `BlogPosting` + `BreadcrumbList` (and `FAQPage` if `faq` is set) JSON-LD, and appears in `dist/sitemap-0.xml` and `dist/rss.xml`.
   - If `npm run dev` was already running before creating the `.mdx` file, stop it and run `npm run dev:reset` so `getStaticPaths()` picks up the new slug.
