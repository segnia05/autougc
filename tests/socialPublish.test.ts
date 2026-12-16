import { encryptToken } from "../src/lib/social/crypto";
import { platformCanFetchMedia, scheduledTimeIsUsable } from "../src/lib/social/publishPolicy";
import { dispatchToInstagram, dispatchToTikTok, dispatchToYouTube, instagramPublishResult, tikTokPublishResult } from "../src/workers/socialPublisher";

function assert(condition: unknown, message: string) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

async function run() {
  process.env.ENCRYPTION_SECRET ||= "unit-test-encryption-secret";
  const mockToken = encryptToken("mock_oauth_access_token_super_secret");
  const tiktok = await dispatchToTikTok(mockToken, "https://cdn.example.com/video.mp4", "Caption");
  const instagram = await dispatchToInstagram(mockToken, "https://cdn.example.com/video.mp4", "Caption");
  const youtube = await dispatchToYouTube(mockToken, "https://cdn.example.com/video.mp4", "Caption");
  assert(tiktok.success === false, "A mock TikTok token must not publish.");
  assert(instagram.success === false, "A mock Instagram token must not publish.");
  assert(youtube.success === false, "YouTube upload must not report success.");
  assert(!tiktok.postUrl && !instagram.postUrl, "A failed publish must not invent a public post URL.");

  assert(platformCanFetchMedia("https://cdn.example.com/renders/video.mp4"), "A public HTTPS file can be fetched by a platform.");
  assert(!platformCanFetchMedia("http://localhost:3000/renders/video.mp4"), "A local file cannot be posted.");
  assert(!platformCanFetchMedia("/renders/video.mp4"), "A relative file cannot be posted.");

  const missing = tikTokPublishResult({ data: {} });
  assert(missing.success === false && !missing.postUrl, "TikTok success requires a publish id.");
  const posted = tikTokPublishResult({ data: { publish_id: "pub_123" } });
  assert(posted.success === true && posted.platformPostId === "pub_123" && !posted.postUrl, "A TikTok publish id is not a public video URL.");
  const shared = tikTokPublishResult({ data: { publish_id: "pub_123", share_url: "https://www.tiktok.com/@creator/video/1" } });
  assert(shared.postUrl === "https://www.tiktok.com/@creator/video/1", "A real HTTPS share URL can be stored.");
  const reel = instagramPublishResult({});
  assert(reel.success === false, "Instagram success requires a media id.");

  const { settlePublish, tokenNeedsRefresh, instagramContainerStatus } = await import("../src/lib/social/publishSettlement");
  const accepted = settlePublish({ accepted: true, platformPostId: "pub_123", reservation: "reserved" });
  assert(accepted.publishStatus === "published" && accepted.commit && !accepted.release && accepted.postUrl === null, "Acceptance stores the id and commits one reserved allowance.");
  const second = settlePublish({ accepted: true, platformPostId: "pub_123", reservation: "committed" });
  assert(second.commit === false, "Publishing a video that already used its allowance does not commit another.");
  const rejected = settlePublish({ accepted: false, reservation: "reserved" });
  assert(rejected.publishStatus === "failed" && rejected.release && rejected.platformPostId === null && rejected.postUrl === null, "A rejection releases a reservation that is still reserved.");
  const kept = settlePublish({ accepted: false, reservation: "committed" });
  assert(kept.release === false, "A failed post does not return an allowance that the export already used.");
  const now = new Date("2026-12-11T12:00:00.000Z");
  assert(tokenNeedsRefresh(new Date("2026-12-11T12:04:00.000Z"), now), "A token expiring within five minutes is refreshed.");
  assert(!tokenNeedsRefresh(new Date("2026-12-11T12:20:00.000Z"), now), "A token with time left is not refreshed.");
  assert(instagramContainerStatus({ status_code: "FINISHED" }) === "ready", "A finished Instagram container can be published.");
  assert(instagramContainerStatus({ status_code: "IN_PROGRESS" }) === "wait", "An unfinished Instagram container is not published yet.");
  assert(instagramContainerStatus({ status_code: "ERROR" }) === "failed", "A failed Instagram container is not published.");

  const soon = new Date(Date.now() + 60_000);
  const past = new Date(Date.now() - 5 * 60_000);
  assert(scheduledTimeIsUsable(soon), "A future time can be scheduled.");
  assert(!scheduledTimeIsUsable(past), "A past time cannot be scheduled.");

  console.log("social publish checks passed");
}

run();
