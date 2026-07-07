# Aura — Chase the View

Cinematic single-page product site for **Aura**, a premium matte black personal drone company
based in Dublin, Ireland. DJI-inspired design system: pure white technical sections, deep black
cinematic sections, matte blue (`#0066CC`) accent, Inter typography.

## Run

```
npx --yes serve -l 4715 aura
```

or via the shared `.claude/launch.json` config `aura` → http://localhost:4715

## Highlights

- **Scroll-scrub hero** — the unfold-and-launch film is tied to scroll position (GSAP
  ScrollTrigger pin + scrub). `hero-scrub.mp4` is a short-GOP re-encode (`-g 4 -bf 0`) of
  `hero-unfold.mp4` so seeking stays smooth; it is also blob-fetched to avoid range-request
  stutter.
- **Multi-layer parallax** — engineering schematic drifts behind a transparent drone cutout.
- **Sticky secondary nav** — thin gray bar pins after the hero with blue active-section
  underlines; becomes a horizontal-scrolling tap bar on mobile.
- **Theatre modal** — video grid tiles open a full-screen player (Esc / backdrop close).
- **Compare matrix** — horizontally swipeable on mobile with a sticky metric column.
- Accessories grid collapses to swipe cards on mobile; FAQ accordion; split-screen buy portal.

## Assets

All media generated with Seedance 2.0 / Magnific MCP (videos: 1080p 16:9 8 s, no audio) and
stored locally under `assets/`. The night-bridge clip was produced image-to-video from a
generated keyframe because Seedance moderation blocks text-to-video prompts describing drones
flying over cities at night.
