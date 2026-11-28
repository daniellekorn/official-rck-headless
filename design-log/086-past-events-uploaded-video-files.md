# 086 - Past Events: play uploaded video files, not just YouTube

**Status:** implemented
**Date:** 2026-11-28
**Author:** claude-session (yosef directing)
**Related:** [#050](050-past-events-video-and-scrubber.md) (supersedes its "direct video files aren't rendered" trade-off), [#046](046-whatsapp-video-uploads.md) (same `{kind:"file"}` video item, WhatsApp tiles)

## Problem

Yosef wanted a phone video from the Pre-Selichos Kumzitz (an .mp4 in Google Drive) on that event's Past Events entry. `parseVideos()` already classifies a `video.wixstatic.com` / `.mp4` line in `PastEvents.videoUrls` as `{kind:"file"}`, but `EventArchive.astro`'s `mediaItems()` filtered to `kind === "youtube"` and dropped it silently - the #050 trade-off. Forcing every event video through YouTube is an extra hop for content Wix Media hosts fine (the same reasoning #046 used for the WhatsApp tiles).

## Decision

- **New gallery slide kind** `{ type: "file"; src }` in `GalleryMediaItem` (`wix-media.ts`). `mediaItems()` now maps both kinds; videos still come before photos (#050).
- **Grid tile:** a file video has no thumbnail image, so `PhotoGalleryGrid.astro` renders a muted `<video preload="metadata">` with `#t=0.1` (so mobile Safari paints the first frame) under the existing play-button overlay.
- **Lightbox:** a third media element, `<video data-lightbox-file controls playsinline>`, beside the `<img>` and the YouTube `<iframe>`. It sizes to the clip's own aspect ratio (phone clips are often portrait) capped at 84vh, like a photo. Tap-to-play, no autoplay (matches #050). Playback is stopped (`pause()` + clear `src`) on every slide change away from it and on close.
- **Office workflow unchanged:** paste the Wix Media video URL into `videoUrls`, one per line, same as a YouTube link.

## Verification

Built and checked on Yosef's Mac (2026-11-28). `astro check`: only the old, unrelated `index.astro` error. `npm run build` clean. On the dev server, `/events` -> Pre-Selichos Kumzitz shows the Wix Media video tile with its first frame and play icon; it opens in the lightbox at its own 1280x592 size, plays, and is paused with its `src` cleared when the lightbox closes. That event has only the one video, so moving from the video to a photo wasn't tested on real content.

## Implementation Results

- `9951379` - shipped and released to rckollel.com on 2026-11-28.
