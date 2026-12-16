# Implementation progress

Updated: 8 December 2026.

## Current phase

The signed-in home is the next workspace page. It no longer opens the old ad dashboard.

## Home

- `/dashboard` shows the plan, the real credit balance, and the three steps: library, Studio, exports.
- Connected accounts come from the account list. Connect uses the platform sign-in.
- The schedule list uses saved posts. Scheduled does not mean posted.
- A missing brand profile no longer redirects away, and the page does not fill in a sample audience or posting time.

## Next action

Sign in and open Home. You should see your credit count, the three steps, and an empty schedule if nothing has been scheduled.

## Analytics

- `/analytics` no longer says the feed is live.
- Views, likes, comments, and shares stay on “Not retrieved” until a platform sends them.
- Posted videos are listed from this workspace. A public link is shown only when one was stored.
- Scheduled videos that are not posted yet are counted, and they do not receive made-up metrics.

## Account data

- Owners and admins can download a JSON file of the workspace. Social tokens are not in the file. A failed database read does not return an empty file as if it were complete.
- Removing workspace data deletes Studio projects and exports that are not posting or already posted, holds pending schedules, and disconnects saved social tokens in this app.
- The shared library, stored video files, live social posts, and the sign-in account are not deleted. The page says that.

## Pricing

- Starter is $49 for 20 exports, Growth is $89 for 60, and Scale is $199 for 180. There is no annual discount on the page.
- Library access is a one-time Polar purchase. The page does not invent that price. It does not include monthly credits.
- A checkout button opens Polar only when Polar returns a URL. A missing configuration stays on the page and says checkout is unavailable.
- Returning from checkout does not grant access.

## Milestone 3 and 4

- The platform admin can open a published clip in Studio without buying library access. A customer still needs the one-time purchase.
- Text, font, color, background, shadow, and position can be edited. The line covers the whole clip.
- The preview text is scaled to the phone frame so it matches the export.
- The owner tested the Studio export and confirmed it works.

## Scheduling

- Schedule post is available only after an export video exists.
- The scheduler uses a connected TikTok or Instagram account. Typing a handle does not create an account.
- A scheduled post is saved as not posted. A missing platform response does not become a public post URL.
- YouTube posting stays unavailable.
- If the platform app is not configured, connecting returns to Studio or the dashboard and says the account was not connected.

## Exports

- `/campaigns` lists this workspace’s rendered videos. The sidebar label is Exports.
- A row says Exported, Rendering, Scheduled, Posted, or Not posted. Scheduled does not mean the video is live.
- Download, open the Studio project, schedule, and remove are on the row. Removing an export does not delete a post that is already live.

## Still open

- Rendering still runs inside the web process.
- A live TikTok or Instagram post has not been published.
- A live Polar library purchase has not been verified.
- The signed-in Exports page was not clicked in this session.
