import { encryptToken } from "../src/lib/social/crypto";
import { dispatchToInstagram, dispatchToTikTok, dispatchToYouTube } from "../src/workers/socialPublisher";

async function runSchedulerTests() {
  process.env.ENCRYPTION_SECRET ||= "unit-test-encryption-secret";
  const mockEncryptedToken = encryptToken("mock_oauth_access_token_super_secret");
  const testVideoUrl = "https://cdn.example.com/renders/video.mp4";
  const testCaption = "Exported reaction clip.";

  const results = await Promise.all([
    dispatchToTikTok(mockEncryptedToken, testVideoUrl, testCaption),
    dispatchToInstagram(mockEncryptedToken, testVideoUrl, testCaption),
    dispatchToYouTube(mockEncryptedToken, testVideoUrl, testCaption),
  ]);

  if (results.some((result) => result.success || result.postUrl)) {
    console.error("A publisher reported success without a real platform response.", results);
    process.exit(1);
  }

  console.log("social scheduler checks passed");
}

runSchedulerTests();
