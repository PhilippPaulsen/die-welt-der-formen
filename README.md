# The World of Forms

## Overview

**The World of Forms** is a design research project (2023–) exploring rule-based, generative, and intuitive approaches to form. The project bridges historical form-generation systems — particularly the works of Sébastien Truchet, Dominique Douat, Wilhelm Ostwald, and Hans Hinterreiter — with contemporary computational methods such as p5.js, interactive graphics, and AI-assisted design.

The research culminates in:
- an interactive digital platform (www.die-welt-der-formen.de),
- a critical edition of Ostwald's *Die Harmonie der Formen* and *Die Welt der Formen* (Spector Books, Leipzig, 2027),
- and a series of generative design tools developed in JavaScript and Observable.

Live Website: https://www.die-welt-der-formen.de

This platform is a digital editorial and research environment dedicated to the reconstruction and continuation of Wilhelm Ostwald's theory of form.

---

## Objectives

The project investigates the intersection of:
- historical form theories (Ostwald, Truchet, Douat, Hinterreiter)
- generative and rule-based design
- visual-computational systems (geometry, topology, statistics)
- digital and physical media (AR, 3D, wood, print)
- AI-augmented design and analysis

Through this approach, the project aims to:
- revive and reinterpret overlooked historical form systems,
- translate analog rule sets into digital generative engines,
- reveal how structure, lawfulness, and variation shape visual expression.

---

## Website Structure

### 1. Intro / Main
A bilingual overview of Ostwald's form theory and the goals of the research project. Includes the first interactive generative experiment.

### 2. Harmony of Forms (DE/EN)
Digital bilingual edition of Ostwald's *Die Harmonie der Formen* (1922). Structured chapters, embedded figures, cross-linked table of contents.

### 3. World of Forms (DE/EN)
Digital bilingual edition of *Die Welt der Formen* (1922–25). Systematic presentation of the form universes derived from triangular, square, and hexagonal grids; explanations of reflection, rotation, and translation; pattern sheets 1–338; cross-linked table of contents.

### 4. About
Biographical context for Wilhelm Ostwald and the editor Philipp Paulsen. Acknowledgements to collaborating archives and institutions.

For the development roadmap and long-term vision, see [ROADMAP.md](./ROADMAP.md).

---

## Installation

1. Clone this repository:
```bash
   git clone https://github.com/philipppaulsen/die-welt-der-formen.git
```
2. Navigate to the project directory:
```bash
   cd die-welt-der-formen
```
3. Open `index.html` in your browser to explore the interactive content.

## Usage
- Visit the homepage to explore interactive examples.
- Fork the repository and adapt the code for your experiments.

## Contributors
- Philipp Paulsen: Researcher and Editor

## Typeface
The site is set in Suisse Int'l (family name `SuisseIntl`), a commercially licensed typeface that is **not part of this repository**: its licence does not allow redistribution in public repositories. The web fonts are served from `https://bachmann-paulsen.de/fonts/` (CORS and referer restricted to `die-welt-der-formen.de`). Locally and in forks that request is blocked and the page shows the fallback (`--font-ui`: `"SuisseIntl", system-ui, "Helvetica Neue", Arial, sans-serif`); the browser console then shows an expected CORS message for the font files. The licence proof is held by the licensee, not by this repository. Please do not add Suisse font files to a fork; `.gitignore` and `node tools/test-no-suisse-fonts.cjs` guard against it.

## p5.js
The studio uses p5.js 1.9.0, licensed under the GNU Lesser General Public License 2.1 (LGPL-2.1), not under this repository's MIT License. The library is shipped unmodified as a separate file, `studio/vendor/p5-1.9.0.js`, with its licence text in `studio/vendor/p5-LICENSE.txt` and version and checksum in `studio/vendor/VERSIONS.md`. It is loaded with its own `<script src>` tag in `studio/index.html`, so it can be replaced by another build of p5.js. `notebooks/p5.min.js` (p5.js 1.11.2, licence text in `notebooks/p5-LICENSE.txt`) is not loaded by any page. All third-party code is listed in `THIRD_PARTY_LICENSES.md`.

## License
This project is licensed under the MIT License. The typeface Suisse Int'l is excluded from it (see Typeface), and so is p5.js (see p5.js).