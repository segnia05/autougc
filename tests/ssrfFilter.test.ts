import { validateSafeUrl } from "../src/lib/scraper/ssrfFilter";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

assert(validateSafeUrl("https://example.com/pricing").isValid, "a public page can be read");
assert(!validateSafeUrl("http://127.0.0.1/admin").isValid, "loopback is blocked");
assert(!validateSafeUrl("http://127.4.4.4/").isValid, "the whole loopback range is blocked");
assert(!validateSafeUrl("http://169.254.1.1/").isValid, "link-local addresses are blocked");
assert(!validateSafeUrl("http://169.254.169.254/latest").isValid, "cloud metadata is blocked");
assert(!validateSafeUrl("http://10.1.1.1/").isValid, "private networks are blocked");
assert(!validateSafeUrl("http://user:secret@example.com/").isValid, "embedded credentials are blocked");
assert(!validateSafeUrl("file:///etc/passwd").isValid, "non-http URLs are blocked");

console.log("ssrf checks passed");
