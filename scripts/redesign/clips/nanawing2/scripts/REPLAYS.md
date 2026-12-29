# Nanawing 2 homepage replays

These are offline media builds. They use the Nanawing 2 replay renderer with local demo flights. No gallery requests, pilot recordings or uploads are needed.

Run from the website checkout using Node 24, Chrome and FFmpeg with libx264 and libwebp. Install the simulator's locked dependencies with `npm ci` in its checkout. The original renders used simulator commit `c776516`. The default location is the sibling directory `../nanawing2`. Set `NW2_REPO` to an absolute simulator path to override it.

```sh
node scripts/redesign/clips/nanawing2/scripts/render-replays.mjs
node scripts/redesign/clips/nanawing2/scripts/render-replays.mjs --only=hero --tapes=../nanawing2/outputs/reel
node scripts/redesign/clips/nanawing2/scripts/render-replays.mjs --only=lesson
node scripts/redesign/clips/nanawing2/scripts/render-replays.mjs --only=vertical --vertical="/path/to/portrait-export.mp4"
```

The first command generates both landscape sets. By default the simulator's circuit pilot and tape recorder reconstruct the flights in memory. To use the original V8 snapshots instead, pass their directory with `--tapes`. The separate 9:16 export is optional. Supplying `--vertical` without `--only` builds all three sets. Use an original, uncompressed or high-quality portrait file as the source.

| Set | Source | Files under `site/assets/nanawing2/replays/` |
| --- | --- | --- |
| Hero | `demo-nanaedge.bin`, Alpine Ridge, afternoon, 9.60 to 17.55 seconds | `alpine-turn.mp4` and its full-size poster |
| Lesson | `demo-nanatrainer.bin`, Club Meadow, daylight, 160 frames from 78.4 seconds per angle | `wingman`, `skim` and `pilot` videos and posters with radio, plus `takeoff.webp` at five seconds |
| Vertical | Separate portrait export | `vertical.mp4` and its first frame as `vertical.webp` |

The script overwrites the selected media. JPEG intermediates live in a temporary directory. The off-centre hero camera and increased source resolution apply only to the in-memory render bundle. Check the framing, radio position and timing across the three angles before publishing, especially after a simulator update. GPU and encoder changes can affect the final pixels.

For the two scenery stills, run `node scripts/redesign/clips/nanawing2/scripts/render-fields.mjs`. For the aircraft cutouts, follow the Blender command in `fleet.py`.

### Landing challenge examples

The three touchdown stills are from separate scored NanaTrainer approaches in calm daylight at Club Meadow, simulator `c776516`. The simulator flew a controlled short final for A and full circuits for B and C. Use the first contact for distance and descent, then wait until the aircraft settles for the final grade and bounce count. Use `landingMetric` from the simulator for the public numbers.

| Image | First contact | Distance | Descent | Bounces | Frame shown |
| --- | ---: | ---: | ---: | ---: | --- |
| touchdown-a.webp | 2.000 s | 0.1 m | 0.6 m/s | 0 | First contact |
| touchdown-b.webp | 84.625 s | 0.6 m | 0.5 m/s | 1 | Rebound at 84.915 s |
| touchdown-c.webp | 83.917 s | 10.3 m | 0.6 m/s | 1 | First contact |

These stills are independent of the Free flight camera switcher. If you replace them, capture new scored flights with the landing rings visible, update the captions and check the grade thresholds in the FAQ.

### Rebuild the page

After a new hero capture, generate the 1200 × 630 social image and refresh the page and asset hashes from the website root.

```sh
node scripts/redesign/clips/nanawing2/scripts/share-card.mjs
node scripts/redesign/build-nanawing2-page.mjs
npm run assets:version
npm run assets:check
```
