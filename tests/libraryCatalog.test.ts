import {
  isFreshRelease,
  isPubliclyListable,
  parseCatalogPage,
  publicCardOmitsStorageKeys,
  publicCatalogSelect,
  publicCatalogWhere,
} from "../src/lib/library/catalogPolicy";

function assert(condition: unknown, message: string) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

const now = new Date("2026-12-05T12:00:00.000Z");

assert(
  isPubliclyListable({
    status: "published",
    commercialUse: true,
    expiresAt: null,
    now,
  }),
  "A published commercial clip should be listable.",
);

assert(
  !isPubliclyListable({
    status: "draft",
    commercialUse: true,
    expiresAt: null,
    now,
  }),
  "A draft clip must stay out of the public catalog.",
);

assert(
  !isPubliclyListable({
    status: "published",
    commercialUse: false,
    expiresAt: null,
    now,
  }),
  "A clip without commercial use must stay out of the public catalog.",
);

assert(
  !isPubliclyListable({
    status: "published",
    commercialUse: true,
    expiresAt: new Date("2026-12-01T00:00:00.000Z"),
    now,
  }),
  "An expired license must stay out of the public catalog.",
);

const page = parseCatalogPage(new URLSearchParams("limit=500&q=  hello  &cursor="));
assert(page.limit === 48, `Page size should cap at 48, got ${page.limit}.`);
assert(page.q === "hello", `Search text should be trimmed, got ${page.q}.`);
assert(page.cursor === null, "An empty cursor should be ignored.");

const where = publicCatalogWhere(now);
assert(where.status === "published", "Public query must require published status.");
assert(where.license.is.commercialUse === true, "Public query must require commercial use.");

const selected = publicCatalogSelect();
assert(!("originalKey" in selected), "Public cards must not select original storage keys.");
assert(!("previewKey" in selected), "Public cards must not select preview storage keys.");
assert(publicCardOmitsStorageKeys(), "Public card fields must omit storage keys.");
const published = new Date("2026-12-10T00:00:00.000Z");
assert(isFreshRelease(published, new Date("2026-12-16T00:00:00.000Z")), "A clip published within seven days is new.");
assert(!isFreshRelease(published, new Date("2026-12-18T00:00:00.000Z")), "A clip older than seven days is not labeled new.");
assert(!isFreshRelease(null, published), "An unpublished clip is not labeled new.");

console.log("library catalog policy checks passed");
