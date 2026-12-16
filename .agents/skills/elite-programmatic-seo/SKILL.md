---
name: elite-programmatic-seo
description: Design programmatic SEO as a data and quality system with indexation controls and a pilot-before-scale launch. Use when planning or building template landing pages, keyword sets, or large page collections.
---

# 08 — Programmatic SEO at Scale

## Principle
PSEO is a data and product system, not a page-spinning exercise. Every indexable page must serve a distinct user need with sufficient unique value. A large page count is not a success metric.

## Strategy and eligibility
Before generating pages:
1. Identify a real search demand pattern and user task.
2. Define the page entity and its unique attributes.
3. Confirm the data source is accurate, current, licensed, and sufficiently complete.
4. Group keywords by intent and avoid cannibalization.
5. Define a minimum quality threshold and noindex/omit rules.
6. Estimate maintenance cost and content freshness needs.
7. Pilot a small representative cohort before scaling.

Do not publish thousands of near-identical pages simply because a keyword list exists.

## Data model
Use structured records with:
- Stable slug and canonical URL.
- Primary query and intent.
- Entity attributes and source provenance.
- Last verified/updated timestamps.
- Page eligibility and quality score.
- Related entities and internal link targets.
- Localization fields where applicable.

Validate records before rendering. Reject missing, contradictory, duplicate, stale, or low-value data.

## Template architecture
Build a small number of robust templates around genuinely different page intents. Templates should support:
- Unique page-specific facts.
- Useful comparisons or workflows.
- Contextual examples.
- Clear next actions.
- Related links based on real relevance.
- Source/methodology notes where data is used.
- Accurate update dates only when meaningful.

Avoid swapping only city names, keywords, or product names in otherwise identical copy.

## Uniqueness and usefulness
Do not rely on a numeric text uniqueness percentage as proof of quality. Evaluate:
- Unique information gain.
- Distinct user intent.
- Different entity attributes.
- Original analysis or utility.
- Accuracy and completeness.
- Whether the page would be useful if search traffic did not exist.

## Indexation controls
- Publish only eligible pages.
- Use canonical URLs consistently.
- Keep sitemap entries limited to canonical, indexable, useful pages.
- Use noindex or omit low-quality, duplicate, empty, or incomplete pages.
- Avoid infinite URL spaces from filters and query parameters.
- Ensure internal links point to canonical destinations.
- Monitor crawl budget and indexation by cohort.
- Do not use robots.txt to hide pages that need to be crawled to observe noindex.

## Next.js implementation
- Generate static pages only when the data and freshness model supports it.
- Use dynamic rendering for genuinely personalized or frequently changing content.
- Use stable slugs and deterministic metadata.
- Avoid build-time generation of unbounded datasets.
- Consider incremental generation/revalidation and bounded sitemap partitioning for large sets.
- Keep private user-specific content out of public page generation.
- Test canonical, metadata, structured data, and rendered content for sample URLs from every template.

## Quality scoring
Create a transparent eligibility rubric, for example:
- Intent match.
- Data completeness.
- Factual confidence.
- Distinctive information.
- Content usefulness.
- Internal link relevance.
- Freshness.
- Duplicate/cannibalization risk.

Set a minimum threshold and make failing records non-indexable or unpublished. Do not use a score to disguise subjective content quality; manually review samples.

## Launch plan
1. Build a keyword-to-page map.
2. Validate data and template with a small cohort.
3. Review pages manually across edge cases.
4. Launch a limited set.
5. Monitor crawl, indexation, impressions, engagement, and conversions.
6. Diagnose template-level failures.
7. Expand only when quality and search performance justify it.

## Prohibited practices
No doorway pages, spun text, fabricated location/business facts, fake comparisons, fake reviews, hidden keyword blocks, mass-generated thin pages, or misleading claims.
