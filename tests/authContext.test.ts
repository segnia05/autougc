import { getAuthContext } from "../src/lib/auth/getAuthContext";
import { secretsMatch } from "../src/lib/security/secretCompare";

async function runAuthTests() {
  console.log("=== Running Multi-Tenant Auth Context Unit Tests ===");

  const unauthContext = await getAuthContext();
  if (unauthContext !== null) {
    console.error("Unauthenticated request should return null, got:", unauthContext);
    process.exit(1);
  }
  console.log("Passed: unauthenticated request returns null");

  const spoofed = new Request("https://autougc.ai/api/v1/videos", {
    headers: {
      "x-user-id": "user_prod_tester_01",
      "x-organization-id": "org_enterprise_lumina",
    },
  });
  const spoofedContext = await getAuthContext(spoofed);
  if (spoofedContext !== null) {
    console.error("Caller-supplied identity headers were accepted:", spoofedContext);
    process.exit(1);
  }
  console.log("Passed: x-user-id and x-organization-id are ignored");

  if (secretsMatch("secret-a", "secret-b") || !secretsMatch("same-secret", "same-secret") || secretsMatch("", "same-secret")) {
    console.error("Secret compare failed");
    process.exit(1);
  }
  console.log("Passed: secret compare rejects mismatches and empty values");

  console.log("=== ALL AUTH CONTEXT TESTS PASSED ===");
}

runAuthTests().catch((err) => {
  console.error("Auth test execution failed:", err);
  process.exit(1);
});
