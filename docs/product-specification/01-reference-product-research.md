# 01 — Reference product research

Source: public pages fetched 11 December 2026. Private dashboards, checkout, and unpublished APIs were not accessed.

## Verified public functionality

From https://volumereel.com/ and https://volumereel.com/reactions, https://volumereel.com/hooks, and https://volumereel.com/docs:

- The public library count on those pages was **2,493** reaction clips. The marketing page says hundreds of new reactions are added every week. That is VolumeReel's claim, not this product's 200-per-week target.
- Clips are presented as AI remakes of reactions from posts that already received views. The page shows a persona name and an emotion (examples seen: Mina Surprise, Layla Shock, Daniela Confused, Skylar Annoyed, Mina Disgust).
- **100 clips are free to watch. 2,393 unlock with a license.** Previews are described as small and silent. Licensed downloads are described as full size and without a watermark.
- Purchase is one-time, with a rising public price ladder ($49, $70, $99, $149, $197, $240, $300, $397, $497). The page says the price does not go back down and that a buyer receives every reaction added after purchase, plus format prompts and an API.
- The reactions browser filters by persona ("All personas") and opens a clip as `{Persona} {Emotion}`.
- A hooks library is public: 995 text hooks, 20 free and 975 locked, with the app name replaced by `[app]`. Same license as the reactions.
- A public REST API and MCP server exist for license holders. Documented tools include search, get, list personas, list emotions, download, and account status. Docs state: base URL `https://volumereel.com/api/v1`, Bearer API keys, no CORS, 5 keys, 120 requests a minute, download links 30 a minute, and a stated license limit of 4,000 downloads a day. Preview media in the example is 540×960 and silent. Full file is described as 1080×1920. Download URLs in the docs are single-use and short-lived (10 minutes in the MCP description).

## Inference, not verified

- Persona and emotion are first-class filters in their data model. The public UI and API query names support that. Their internal schema was not inspected.
- "Put it in front of your app demo" describes a workflow of pairing a reaction with a product demo. Whether they composite that in-browser was not verified. Their API download returns a file the customer can edit elsewhere.

## Unknown

- Their payment provider, webhook design, and refund behavior.
- Whether they offer a monthly subscription. The public homepage describes one payment that includes future reactions. That is **not** this product's model.
- Studio text layers, captions, or in-app rendering. Not found on the pages fetched.
- TikTok or Instagram publishing from their app. Not found.
- Exact preview duration. "Small and silent" was verified. "Two seconds" was not stated on the pages fetched.

## What this product should take

| VolumeReel capability | Decision |
|---|---|
| Browse by face/persona and emotion, paginated, preview before unlock | Include the pattern: browse, filter, short preview, locked state. Personas are **not** a confirmed entity here. Emotions and categories are. |
| Full file only after entitlement; short-lived download URL | Include. |
| One-time library that includes every future clip | **Exclude.** Lifetime here is the original 3,000+ launch library only. New batches are $30 packs. Monthly access is separate and ends when the subscription ends. |
| Rising $49–$497 price | **Exclude.** Confirmed prices are $149.99, $50/month, and $30/pack. |
| Public REST API and MCP for customers | **Exclude** until explicitly approved. |
| Viral hook text library | **Exclude.** Studio text is written by the customer or drafted from their site. Do not import VolumeReel hook copy. |
| Group calls, prompt marketplace, Discover | **Exclude.** |

## What not to copy

Do not copy VolumeReel names, persona images, clip files, hook sentences, or branding. Persona portraits on their site are their assets.
