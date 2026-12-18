import { TEMPLATES_CATALOG } from "../src/lib/seo/templatesData";
import {
  buildHomepageJsonLd,
  buildPricingJsonLd,
  buildFaqJsonLd,
  buildVideoObjectJsonLd,
} from "../src/lib/seo/schema";
import { faqItems } from "../src/lib/marketing/faq";

async function runSeoTests() {
  console.log("--- Running Technical SEO & Schema.org JSON-LD Unit Tests ---");

  // 1. Verify Templates Catalog
  const templateKeys = Object.keys(TEMPLATES_CATALOG);
  if (templateKeys.length < 5) {
    console.error("✗ Failed: Less than 5 pSEO niche templates defined.");
    process.exit(1);
  }
  console.log(`✓ Verified ${templateKeys.length} programmatic niche templates in catalog.`);

  for (const slug of templateKeys) {
    const t = TEMPLATES_CATALOG[slug]!;
    if (!t.title || !t.metaDescription || !t.sampleHook || !t.sampleCta) {
      console.error(`✗ Failed: Incomplete template content for slug: ${slug}`);
      process.exit(1);
    }
    if (t.faqs.length === 0) {
      console.error(`✗ Failed: Missing FAQ rich snippet schema for slug: ${slug}`);
      process.exit(1);
    }
  }
  console.log("✓ All pSEO templates conform to metadata, hook, and rich FAQ schema rules.");

  // 2. Verify SoftwareApplication Schema
  const homeLd = buildHomepageJsonLd("https://autougc.ai", [...faqItems]);
  const graph = homeLd["@graph"];
  if (!Array.isArray(graph) || graph.some((node) => "aggregateRating" in node)) {
    console.error("✗ Homepage schema must not include a rating:", homeLd);
    process.exit(1);
  }
  const faq = graph.find((node) => node["@type"] === "FAQPage");
  if (!faq || faq.mainEntity.length !== faqItems.length) {
    console.error("✗ Homepage FAQ schema does not match the visible questions.");
    process.exit(1);
  }
  console.log(`✓ Homepage schema has ${faq.mainEntity.length} FAQ answers and no rating.`);

  const pricingLd = buildPricingJsonLd("https://autougc.ai");
  const prices = pricingLd["@graph"].map((offer) => offer.price).sort();
  if (prices.join(",") !== "149.99,30.00,50.00") {
    console.error("✗ Pricing schema prices are not the live plans:", prices);
    process.exit(1);
  }
  console.log("✓ Pricing schema lists Lifetime $149.99, Monthly $50.00, and a $30.00 pack.");

  // 3. Verify FAQPage Schema
  const sampleFaqs = [
    { question: "How fast is video rendering?", answer: "Under 15 seconds." },
    { question: "Is commercial license included?", answer: "Yes, 100% royalty-free." },
  ];
  const faqLd = buildFaqJsonLd(sampleFaqs);
  if (faqLd["@type"] !== "FAQPage" || faqLd.mainEntity.length !== 2) {
    console.error("✗ Failed FAQPage schema validation:", faqLd);
    process.exit(1);
  }
  console.log("✓ FAQPage schema verified with valid Q&A entities.");

  // 4. Verify VideoObject Schema
  const videoLd = buildVideoObjectJsonLd({
    name: "Sample TikTok UGC Ad",
    description: "High converting vertical ad demo",
    thumbnailUrl: "https://assets.autougc.ai/thumbnails/ad_01.jpg",
    uploadDate: "2026-10-25T00:00:00Z",
    duration: "PT15S",
  });
  if (videoLd["@type"] !== "VideoObject" || videoLd.duration !== "PT15S") {
    console.error("✗ Failed VideoObject schema validation:", videoLd);
    process.exit(1);
  }
  console.log("✓ VideoObject schema verified with ISO 8601 duration.");

  console.log("✓ All Technical SEO & Schema.org tests passed cleanly!");
}

runSeoTests();
