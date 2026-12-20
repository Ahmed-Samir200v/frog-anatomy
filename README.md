# Frog Anatomy · تشريح الضفدع

An interactive 3D frog dissection lab for the browser, with Arabic and English anatomy labels and explanations.

**[Open the live demo](https://ahmed-samir200v.github.io/frog-anatomy/)** · [High-detail model](https://ahmed-samir200v.github.io/frog-anatomy/?m=hq)

## Live demo screenshots

### Explore with the compact interface

![The full 3D frog specimen with the compact toolbar, layer icons, and dissection stages](docs/screenshots/minimal-explore.jpg)

### Follow the guided dissection with narration

![The heart highlighted in the 3D specimen beside the English guide transcript and the Back, Pause, and Next buttons](docs/screenshots/guided-dissection.jpg)

### Use the Arabic guide on mobile

<img src="docs/screenshots/arabic-mobile-guide.jpg" alt="Arabic guided dissection on a phone, with the 3D specimen above the transcript and narration controls" width="350">

## Inside the lab

- **Cinematic intro** opens from the title screen and runs for about 13 seconds. With Reduce Motion enabled, it presents the same stages and captions as still scenes and gives them more reading time.
- **Explore** 146 selectable structures. Search for a part, toggle layers, and isolate structures to see how they fit together. Selected parts have a hologram outline and scanlines.
- **Guided dissection** walks through 11 steps with a focused 3D view, Arabic and English narration, and an on-screen transcript. Choose **Listen** to start. Narration follows the guide as you advance and uses the current interface language.
- **Quiz** tests recognition and recall in 10 questions.

Drag to rotate, scroll or pinch to zoom, and right-drag or drag with two fingers to pan. Search opens the layers and parts drawer. Select a structure for a short anatomy card and open **Details** to read more. The sliders button beside the dissection stages opens the camera and layer controls.

On phones, the guide opens below the model in portrait and moves beside it when there’s room in landscape.

The default model uses smaller WebP color and material maps. The high-detail link keeps the larger color and normal maps for close inspection. The guide loads one narration recording at a time.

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
