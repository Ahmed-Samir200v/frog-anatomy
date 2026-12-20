# Validation, 2026-12-20

Test PC: Windows 11 Pro, NVIDIA RTX 4060 Ti. `src/selftest.js` presses the real controls and checks the result (32 checks: loading, data, layout, guide, quiz, isolate, hide, search, sliders, reset, language, sound, replay, card, script errors).

| Where | Size | Result |
|---|---|---|
| **FrogAnatomy.exe** | 1920x1009 | 32/32, full screen on and off, closes normally |
| **FrogAnatomy-Preview.html**, opened from disk | 1344x725 | 32/32 |
| Web, high-detail model | 1360x820 | 32/32 |
| Web, tablet landscape | 1024x700 | 32/32 |
| Web, tablet portrait | 768x1024 | 32/32 |
| Web, phone landscape | 844x390 | 32/32 |
| Web, phone | 375x812 and 360x640 | 32/32 |

- **Speed:** 60 frames per second during the film in the EXE (median 16.8 ms, 99th percentile 19.0 ms). Drawing stops when nothing moves.
- **Offline:** no request leaves the app in the EXE or the preview file.
- **Quiz:** for each of the 34 parts it can ask about, the part can be clicked from the opening view.
- **Sound:** the film follows the clock of the music, so they stay together even if frames drop. The ambience loops without a seam, and no file peaks above -1 dBFS.
- **Anatomy text:** 96 entries checked, 14 corrected. 20 fully confirmed, 67 partly, 9 could not be checked. Details in `anatomy-review.md`.

## Not tested
- A real phone or tablet (sizes were emulated on a PC), Safari, Firefox.
- PCs with weak or integrated graphics.
- Windows 10, and a PC without the WebView2 Runtime.
- How the sound mix feels to a listener: levels, timing and decoding were measured, not judged by ear.
