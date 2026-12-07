# Community listing assets

Everything the Figma Community listing shows, kept in the repo so listing
changes are reviewed like code. [RELEASE.md](../../RELEASE.md) says when to
use it.

| Path | What it is |
| -- | -- |
| [`listing.md`](listing.md) | The text for each field of Figma's publish form, including the security disclosure answers |
| [`thumbnail.png`](thumbnail.png) | The listing thumbnail, 1920 × 1080 |
| [`carousel/`](carousel) | The carousel images, 1920 × 1080, uploaded in file-name order |
| [`artwork/`](artwork) | The sources that render the images |

The icon is [`assets/icon-128.png`](../../assets/icon-128.png).

## Rendering the images

The images are rendered, not drawn by hand: each plugin screen in them is a
screenshot of the real plugin UI. `artwork/render.mjs`:

1. builds the plugin in dev mode (`dist/`, the same as `npm run build:dev`),
2. serves it next to a mock plugin API with a made-up workspace, Fieldnote
   Studio, and its campaigns (`server.mjs`),
3. runs the UI in headless Chrome with `harness.html` standing in for Figma's
   main thread, and screenshots each screen at 2×,
4. places the screenshots and the demo designs (`frames.html`) on the slides
   (`slides.html`), and writes `thumbnail.png` and `carousel/*.png`.

```sh
npm ci                     # from the repository root: the plugin build needs it
cd docs/community/artwork
npm install
npm run render
```

It needs Google Chrome (set `CHROME_PATH` if it isn't in `/Applications`) and
network access for Google Fonts and the getogen.com waves photo. Port 9001
must be free, so stop a local Ogen API first. Afterwards, `dist/` holds a dev
build: run `npm run build:prod` before anything that needs a production build.

Render again when the plugin's screens change, then check the images before
committing them.

- **Copy on a slide:** `SLIDES` in `slides.html`.
- **Demo data:** the campaigns and posts in `server.mjs`, the selected frames
  in `harness.html`, and the designs in `frames.html`.
- **A new screen:** a scene in `SCENES` (`harness.html` and `render.mjs`),
  then a slide that shows its panel.
