# Frog Anatomy

An interactive 3D frog dissection lab with English anatomy labels, explanations, and guided narration.

**[Open the live demo](https://ahmed-samir200v.github.io/frog-anatomy/)** · [High-detail model](https://ahmed-samir200v.github.io/frog-anatomy/?m=hq)

## Live demo screenshots

### Explore with the compact interface

![The full 3D frog specimen with the compact toolbar, layer icons, and dissection stages](docs/screenshots/minimal-explore.jpg)

### Follow the guided dissection with narration

![The heart highlighted in the 3D specimen beside the English guide transcript and the Back, Pause, and Next buttons](docs/screenshots/guided-dissection.jpg)

## Inside the lab

- **Cinematic intro** is a 10-second captioned video. Choose **Open 3D lab** to go straight to the specimen. The video and 3D viewer load only when selected.
- **Explore** 146 selectable structures. Search for a part, toggle layers, and isolate structures to see how they fit together. Selected parts have a hologram outline and scanlines.
- **Guided dissection** walks through 11 steps with a focused 3D view, English narration, and an on-screen transcript. Choose **Listen** to start. Narration follows the guide as you advance.
- **Quiz** tests recognition and recall in 10 questions.

Drag to rotate, scroll or pinch to zoom, and right-drag or drag with two fingers to pan. Search opens the layers and parts drawer. Select a structure for a short anatomy card and open **Details** to read more. The sliders button beside the dissection stages opens the camera and layer controls.

On phones, the guide opens below the model in portrait and moves beside it when there’s room in landscape.

The default model uses simplified geometry and smaller WebP maps. The high-detail link is available for close inspection. Lab sounds are optional, and the guide loads one narration recording at a time.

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
| `src/js/data.js` | English anatomy text |
| `data/` | Anatomy data exported as JSON and CSV |
| `docs/` | Anatomy references, credits, and validation notes |
| `tools/lab-engine.mjs` | Babylon.js entry point for the standalone browser bundle |
| `.github/workflows/pages.yml` | Publishes `src/` to GitHub Pages after pushes to `main` |

## Credits

See the [project credits](docs/CREDITS.md) for asset attribution and the [anatomy review](docs/anatomy-review.md) for sources and review notes.
