# Brendan Siow · Senior Software Engineer

Building reliable backend systems and product experiences that hold up in production.

[Golang](https://go.dev/) · [Kubernetes](https://kubernetes.io/) · [OpenSearch](https://opensearch.org/) · [SvelteKit](https://kit.svelte.dev/) · [Flutter](https://flutter.dev/)

---

Senior software engineer at FeedMe, building payments and merchant systems across five markets. Previously worked on MB.OS data services at Mercedes-Benz Malaysia, payment integrations at Revenue Monster, and investment apps at iFAST.

## 🚀 Selected Work

| Project                          | Stack                                              | Context                                       |
| -------------------------------- | -------------------------------------------------- | --------------------------------------------- |
| FeedMe POS payment integration   | Golang, Flutter, Vue, Node.js, MongoDB             | 12+ payment acquirers, QR, terminals, SoftPOS |
| MB.OS Data Registry              | Golang, OpenSearch, Kubernetes, Azure EventHub     | EU Data Act compliance, metadata governance   |
| Revenue Monster Payment Platform | Golang, React, Alibaba Cloud                       | Payment gateway, Apple Pay, Google Pay        |
| iFAST Global Markets             | Flutter, React Native, CI/CD                       | Regional investment app, mobile delivery      |
| Topdeck                          | Kotlin Multiplatform, SwiftUI, SvelteKit, Supabase | Offline-first Pokémon TCG tournament journal  |

## 🏆 Recognition

- **Top 6 Finalist** — Vibathon / VHACK 2025 (AI-powered interview analysis)

## 📬 Contact

- [LinkedIn](https://linkedin.com/in/brendan-siow)
- [GitHub](https://github.com/brendansiow)
- [Email](mailto:brendansiowx96@gmail.com)

---

Built with [SvelteKit](https://kit.svelte.dev/), [Tailwind CSS](https://tailwindcss.com/), and deployed on [GitHub Pages](https://pages.github.com/).

## Maintaining the portfolio and resume

Edit `src/lib/content/portfolio.json` for shared experience, projects, skills,
education, activities, and personal details. `src/lib/types.ts` checks the structure.
The portfolio is public: content included in that JSON and used on the site should
be suitable for public viewing. The hero includes a direct public PDF download;
the HTML resume renderer is not a public route.

### Website

```sh
npm ci
npx playwright install chromium # once per machine
npm run dev
npm run build
npm run preview
```

`npm run build` generates the resume, prepares its public copy, and builds
the website in `build/`. The deployment workflow publishes that directory,
including both PDFs named by `resume.filenames` in the shared JSON. The download follows the active site theme and defaults to light without JavaScript.

`npm run dev` generates both PDFs at startup and refreshes them whenever you save
`src/lib/content/portfolio.json`. Wait for “Light and dark resumes updated.” in the
terminal before opening the new files.

### Resume export

```sh
npx playwright install chromium # once per machine
npm run build:pdf
```

The local renderer runs on `127.0.0.1` outside the website's route tree.
It exports `private/output/resume.pdf` and `private/output/resume-dark.pdf`
from the same content, then stops. The dark version uses the portfolio's dark theme.
`npm run prepare:resume` copies both PDFs to `static/` using `resume.filenames`,
making them available for download in subsequent builds.
Generated copies are Git-ignored; CI recreates both public PDFs for each deployment. Use `RESUME_PORT=4322 npm run build:pdf` if port 4321 is busy.

The two-page A4 resume uses Inter and Maple Mono. Recent roles lead the first
page. Earlier professional experience, skills, independent projects, recognition
and the degree follow on page two. Edit `resume.specialty`, `resume.summary`, job `resumeHighlights`
and project `resumeDescription` in the shared JSON. Select projects with
`includeInResume: true`. The renderer falls back to the website descriptions.

Set a company project's `employerId` to the matching `workExperience` entry's `id`.
The portfolio and both PDFs combine that employer's project technologies with
any additional tools listed on the job, showing each technology once and only
when it also appears in the shared skills list.

The exporter checks each sheet for overflow before writing the PDF. Decoration
is flattened to avoid transparency seams while text remains selectable and links
clickable. Adjust section grouping in `ResumePDF.svelte` as content grows, then
run the private tests and review the rendered pages.

### Tests

```sh
npm test                    # build the site/PDF and test downloads and private route isolation
npm run test:e2e            # rerun public tests against the last website build
npm run test:report         # public test report
npm run test:resume         # explicitly export and test the local PDF
npm run test:resume:report  # local-only report with rendered resume pages
```

Public tests cover mobile and desktop, both themes, shared content, missing local
assets, browser errors, overflow, theme persistence, and no-JavaScript contact.
They also require old resume URLs and private output paths to return 404, and
verify that only the two configured public PDFs are present, with no private folders.
The download test checks the PDF response, filename, and actual downloaded bytes.

Local PDF tests check A4 pagination, section order, extractable content, links,
and rendered surfaces. The test report includes previews for layout review.

Public CI generates the PDF for download, then runs public portfolio tests.
The separate PDF visual-test suite remains opt-in. Renderer sources, temporary
decoration, and private test reports are never deployed. The published files are selected by `resume.filenames.light` and `resume.filenames.dark`.

## Design and navigation

Education is kept in the shared data for the resume and is not displayed on the public portfolio. Company logos use complete PNG wordmarks without decorative frames.

The public site uses neutral glass surfaces, Maple Mono headings, and
Helvetica Neue / Helvetica body text (with Arial as a fallback). Color
is reserved for company logos and app screenshots. All logo artwork is served locally; origins and
theme variants are recorded in `static/assets/logos/SOURCES.md`.

The floating header links to About, Experience, Work, Skills, Activity,
and Contact. On smaller screens these links move into a native disclosure menu
that works without JavaScript. With JavaScript, it closes after navigation and
supports Escape and active section tracking. Theme preference persists locally,
and the root canvas uses the current theme to avoid white overscroll flashes.

Career dates, projects, skills, and education were reconciled with the supplied
LinkedIn profile export. FeedMe is the current employer; the financing project
is explicitly labelled pre-launch. Edit the shared JSON for future changes.

The short About introduction lives in the hero glass card, before Selected Work.
Edit `personalInfo.aboutSummary` for the card and `heroSummary` for the headline introduction.

GitHub Pages deploys from the public `main` branch. The workflow tests the public
website, then rebuilds with `BASE_PATH=/portfolio` for project hosting. Generated
PDFs are never committed. Deployment includes the configured public PDF, while
private renderer files and reports remain excluded.

### UI design and accessibility

The visual rules are documented in [docs/design-system.md](docs/design-system.md).
Public tests include axe accessibility scans in both themes, keyboard-operated
project disclosure, mobile menu dismissal and focus, touch target dimensions,
reduced motion, and portrait/landscape layouts.

### App screenshots

Projects with an `apps` array render as visible app showcases, outside the
More projects disclosure. Each app has a `name`, `storeUrl` or `liveUrl`, and `screenshots`
array (`src`, `alt`, `width`, `height`). A single project can contain multiple
apps, such as the Bisync Operator and Pasar AI Flutter flavors.

Store previews are local files under `static/assets/projects/`. Source listings
and original image URLs are recorded in `static/assets/projects/SOURCES.json`.
They show the current store presentation, separately from historical contribution
copy. Images keep their original proportions and can be opened full size.
App metadata and screenshot galleries affect only the website.
Topdeck uses mobile web captures from `topdeck.wtf` with a local sample journal,
including the dashboard, deck collection, recorded rounds, and recap preview.
