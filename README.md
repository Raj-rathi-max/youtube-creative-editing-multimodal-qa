# FrameProof — YouTube Creative Editing & Multimodal QA Portfolio

A responsive, privacy-first creative quality assurance studio for visual editors, thumbnail reviewers and AI-content evaluators. The portfolio includes original AI-generated editorial imagery, an explicitly simulated grading comparison and a silent synthetic sample-frame sequence.

## Workflows

- **Image and thumbnail QA**: local image uploads, source dimensions and aspect ratio, small-screen preview, safe-area overlay, measured exposure, clipping, contrast, saturation, fine-detail and possible block-grid artifacts.
- **Prompt-to-image alignment**: measurable color, lighting and orientation cues; explicit human judgment checklist for subject alignment, geometry/anatomy, text, composition, lighting and artifacts with reviewer evidence.
- **Before/after editing**: reference/candidate upload, wipe slider, pixel difference heatmap, normalized mean absolute error, changed-pixel rate and global luminance structural-similarity heuristic.
- **Video QA**: sample up to 12 evenly spaced frames from browser-supported local videos up to 100 MB and 120 seconds, temporal change profile, near-identical and abrupt sample-change signals, frame thumbnails and metrics.
- **Evaluation dashboard**: 30 authored pixel fixtures in six defect families; real deterministic detector checks, searchable and filterable records, inspection and CSV/JSON exports.

## Run
Open index.html directly for most features; static hosting uses a release.json health marker. No backend or external inference API needed.
```sh
node test.cjs
bash build.sh
python3 -m http.server 8000 --directory dist
```
The single deployable HTML contains CSS, JavaScript and optimized original AI-generated WebP imagery. Build and CI use Node.js 22. GitHub Actions adds Chromium desktop and mobile regression tests. Render static build command: bash build.sh; publish path: dist.

## Methodology and limitations
Pixel-based heuristics are directional, not professional visual quality accuracy. The quality score is 100 minus 11 per configured review flag. The engine is not a trained VLM, generative detector, deepfake detector, OCR model, or automated identity/anatomy verifier. High change may reflect intentional editing; smooth content may legitimately have little detail. Prompt context, object consistency, identity, text accuracy and subtle artifacts require human judgment. Video sampling cannot certify frame-level continuity or audio quality. All benchmark cases are synthetic, not independent real-world labels. User files and notes are handled locally, reports generated only on request. The demo is not affiliated with YouTube.

## Attribution
Original editorial examples generated specifically for this portfolio using AI; simulated color grading and silent frame sequencing are browser diagnostics. No audio, external footage or proprietary project assets are included.
