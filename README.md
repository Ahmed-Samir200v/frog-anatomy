# Frog Anatomy · تشريح الضفدع

An interactive 3D frog dissection lab for the browser, with Arabic and English anatomy labels and explanations.

**[Open the live demo](https://ahmed-samir200v.github.io/frog-anatomy/)** · [High-detail model](https://ahmed-samir200v.github.io/frog-anatomy/?m=hq)

## Live demo screenshots

### Explore a structure

![The heart selected in Explore mode, with the 3D specimen and its anatomy card visible](docs/screenshots/heart-hologram.jpg)

### Follow the guided dissection

![Guided dissection step two showing the abdominal muscles and an anatomy explanation](docs/screenshots/guided-dissection.jpg)

### Take the quiz in Arabic on mobile

<img src="docs/screenshots/arabic-quiz.jpg" alt="Arabic quiz on a mobile screen with the 3D frog specimen and quiz controls" width="330">

## Inside the lab

- **Explore** 146 selectable structures. Search for a part, toggle layers, and isolate structures to see how they fit together. Selected parts have a hologram outline and scanlines.
- **Guided dissection** walks through 11 steps with a focused 3D view and anatomy notes.
- **Quiz** tests recognition and recall in 10 questions.

Drag to rotate, scroll or pinch to zoom, and right-drag or drag with two fingers to pan. Select a structure to open its anatomy card. Use the language button to switch between Arabic and English.

The default model uses smaller WebP color and material maps. The high-detail link keeps the larger color and normal maps for close inspection. Audio loads after you choose the intro or enter the lab, and the mobile layout uses lighter panel effects.

## Run locally

Serve `src/` over HTTP and open [localhost:8766](http://localhost:8766/). A WebGL-capable browser is required. There are no packages to install or build steps for the web viewer.

```sh
python -m http.server 8766 --bind 127.0.0.1 --directory src
```

On Windows, you can also run `powershell -File tools/serve.ps1`.

## Project files

| Path | Contents |
| --- | --- |
| `src/` | Viewer, Babylon.js, and the models, fonts, and audio used by the demo |
| `src/js/data.js` | Bilingual anatomy text |
| `data/` | Anatomy data exported as JSON and CSV |
| `docs/` | Anatomy references, credits, and validation notes |
| `.github/workflows/pages.yml` | Publishes `src/` to GitHub Pages after pushes to `main` |

## Credits

See the [project credits](docs/CREDITS.md) for asset attribution and the [anatomy review](docs/anatomy-review.md) for sources and review notes.
