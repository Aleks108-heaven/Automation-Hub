# Automation Hub

A self-study hub for QA engineers covering test automation (Playwright, Cypress, Selenium, Katalon, Applitools, Vibium and other frameworks), API testing, framework engineering, CI/CD, flaky tests, AI testing and ISTQB certification. It comes with its own design system. Versions, exam facts and security lists were last checked against official sources on 1 January 2027.

## Start here

Open **`1-learning-hub/automation-hub.html`** in any modern browser (double-click it). It works offline, apart from the web font, which falls back to system fonts. When online, each visit loads IBM Plex from Google Fonts, so Google sees the reader's IP address.

## How to run

### Option 1: open the file (no install)

1. Clone or download the repository:

   ```sh
   git clone https://github.com/Aleks108-heaven/Automation-Hub.git
   cd Automation-Hub
   ```

2. Double-click `1-learning-hub/automation-hub.html`, or drag it into Chrome, Edge, Firefox or Safari.
3. Choose a language at the bottom of the sidebar (on a phone, open **Menu** first). You can also link straight to one:

   | Language | Link |
   | --- | --- |
   | English | `automation-hub.html` |
   | Українська | `automation-hub.html?lang=uk` |
   | Polski | `automation-hub.html?lang=pl` |
   | Español | `automation-hub.html?lang=es` |

   Add a page name after `#` to open it directly, for example `automation-hub.html?lang=pl#exams` or `#playwright`.

### Option 2: serve it locally

Handy if you want to open the hub from a phone on the same network. Use either command, run from the repository folder:

```sh
npx serve@14.2.8 1-learning-hub   # Node.js, version pinned (checked 1 January 2027)
python -m http.server -d 1-learning-hub 8080   # Python 3, nothing to download
```

`serve@14.2.8` pins the package itself, not its own dependencies (`npx` has no lockfile). If that matters, use the Python command.

Then open `http://localhost:8080/automation-hub.html` (for `serve`, use the port it prints).

### The design system

Open `2-design-system/components-gallery.html` to see every component in light and dark mode. `2-design-system/README.md` is the brand book.

## Online version (Claude artifact)

The hub and its design system are also published as private pages in your Claude artifacts gallery:

- **Automation Hub**: <https://claude.ai/artifact/AVdWTrGW8r1uWPs3efaeNX>
- **Design system**: <https://claude.ai/artifact/KgEHmdqwRje9HtsdjP8kcE>

About the online version:

- **It's private.** Only you can open it until you share it from the page's **Share** menu.
- **Progress is stored separately** from the local file: each copy remembers its own progress in the browser. To carry progress from one to the other, use **Export progress** and **Import progress** in the sidebar. Online, the export goes through the viewer, which may ask you to confirm the file.
- **To update it:** run `node tools/build-hub.js --artifact <file>` and ask Claude Code to republish that file to the URL above. The link stays the same. The page declares one capability, `downloads`, for the export; keep it. This copy leaves out the Content-Security-Policy, because the artifact viewer wraps the page and applies its own.
- **In the terminal:** `/artifacts` in Claude Code lists your artifacts. Press `o` to open one, `c` to copy its link.

## Editing and building

The HTML file is generated. Edit the files in `1-learning-hub/source/` and rebuild.

**Requirements:** Node.js 20+.

```sh
npm run build                    # writes 1-learning-hub/automation-hub.html
```

The build joins the files in this order: `part1.html` (styles and layout), `data.js` → `data7.js` (English content), `i18n.js`, `i18n/*.js` (translations), `app.js`. The list lives in one place, `tools/lib/sources.js`, which the build, the translation check and the question bank share. The build also adds a Content-Security-Policy that allows only this exact script, by its SHA-256 hash, so never edit the HTML by hand: the page would stop working.

### Changing content

| To change… | Edit |
| --- | --- |
| A module's English text, quiz or sources | `data.js`–`data7.js` (later files add modules and sections; each section body is defined once) |
| Flashcard pictures | `FC_PIC` (which picture each card gets) and `PIC` (the drawings) in `data5.js` |
| Exam-only questions | `EXAM_BANK` in `data3.js`, `data4.js`, `data6.js` and `data7.js` |
| Bug lab exercises | `LAB` in `data7.js` (code, faulty lines, fix), and `TR.<lang>.lab` in `i18n/<lang>-7.js` |
| Which modules a study-path step links to | `PATH_LINKS` in `data7.js` |
| Buttons, labels and messages (all languages) | `UI.en`, `UI.uk`, `UI.pl`, `UI.es` in `i18n.js` |
| Translated module content | `i18n/<lang>-1.js` (Foundations, Tools), `-2` (Framework), `-3` (Quality, AI, Certification), `-4` (tracks, glossary, checklist, study path, exam bank), `-5` (the September 2026 additions), `-6` (test design, security testing, defect reporting), `-7` (chatbot and agent security, bug lab) |
| Final exam mix, pass mark, timer | `FINAL` in `app.js` |
| Colours, spacing, fonts, motion | `2-design-system/tokens.json`, then run `node tools/build-tokens.js` (the token block in `part1.html` is generated; layout and component CSS stay in `part1.html`) |

**Rules that keep things working:**

- **Add quiz questions to the end of a module's list.** Saved answers are stored by position, so inserting in the middle scrambles them.
- **Keep wrong answers as long as the right one.** `check-i18n.js` fails when the right answer stands out by its length in any language.
- **Translations must match the English structure:** the same number of sections, questions and answer options. Code blocks are written as `${P(0)}`, `${P(1)}`… and are filled in from the English. A translated section that doesn't match simply shows in English.
- **Check the translations after any content change:**

  ```sh
  node tools/check-i18n.js    # prints "ALL OK", or exits with an error
  ```

- **Add new sections to the end of a module** (`M(id).sections.push(...)`). Translations then still line up, and the new section shows in English until it is translated.
- **Regenerate the question bank** when questions change: `node tools/build-question-bank.js`.

## Checks and CI

```sh
npm install        # once: installs Playwright for the browser test
npm run check      # tokens in sync + colour pairs meet WCAG AA + translations match the English + the HTML is a fresh build
npm run build      # rebuild 1-learning-hub/automation-hub.html from source/
npm test           # checks + the four browser suites (about a minute)
```

The smoke test covers accessibility, exam persistence, layout, the translated modules, the weak-spots list and progress export/import. The practice test (`npm run test:practice`) covers option order, retry, "My mistakes", exam scoring, the bug lab, the study path, the Content-Security-Policy and tampered progress files. The integrity test (`npm run test:integrity`) opens all 53 routes in all four languages and fails on console errors, duplicate ids, a missing or doubled `h1`, skipped heading levels, unnamed controls, in-page links to unknown routes, unsafe external links, or horizontal scrolling at 320 px. The mobile test (`npm run test:mobile`) uses the hub by touch on six emulated phones and tablets, the same emulation as Chrome DevTools, and once on a phone slowed down four times; `node tests/e2e/mobile.js --webkit` repeats it in WebKit, Safari's engine.

On GitHub, `.github/workflows/ci.yml` runs all of this on every push and pull request.

**GitLab (optional, not in use yet).** `.gitlab-ci.yml` is ready for a later move and runs the same things: **tokens**, **contrast**, **translations**, **hub-build** (fails if the committed `automation-hub.html` is stale), then the **e2e** browser tests. The Node image is pinned by digest. On the default branch a **pages** job publishes the hub at the Pages root and the design-system gallery under `/design-system/`.

**Putting the repo on GitLab:** create an empty project on GitLab (no README), then

```sh
git remote add gitlab https://gitlab.com/<your-namespace>/automation-hub.git
git push -u gitlab main
```

The pipeline starts by itself. Pages are served at `https://<your-namespace>.gitlab.io/automation-hub/` once the first `pages` job succeeds; check *Settings → General → Visibility → Pages* if the site should not be public. To keep GitHub as the source of truth, add a pull mirror under *Settings → Repository → Mirroring repositories* instead of pushing by hand.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Progress disappeared | Progress is saved per browser and per file location. Opening the file from another folder, browser or private window starts fresh. **Reset progress** in the sidebar also clears it. Use **Export progress** to save a backup file and **Import progress** to restore it anywhere. |
| Export does nothing | The page is running somewhere that blocks downloads (some embedded or sandboxed viewers). Open the file directly in a browser tab. |
| Page stays in English after choosing a language | The browser may be blocking storage, so the choice isn't remembered. Use a `?lang=` link instead. |
| Part of a module is in English in another language | That section's translation no longer matches the English. Run `tools/check-i18n.js` to find it. |
| Fonts look different offline | The IBM Plex fonts load from Google Fonts; without a connection, system fonts are used. |
| The page is empty after editing `automation-hub.html` | The Content-Security-Policy only allows the script it was built with. Edit the files in `source/` and run `npm run build`. |

## What's in this folder

| Folder | Contents |
| --- | --- |
| `1-learning-hub/` | `automation-hub.html`: the complete hub in one file. It has 35 modules in 6 tracks, each opening with learning objectives. It also has 203 quiz questions, 75 exam-only questions, 90 illustrated flashcards, a bug lab with 12 defects to find, a tool picker, a 25-point framework checklist, a study path, per-track exams, a timed 40-question final exam, a guide to how the exams work, a cheat-sheets & references page and a career-prep page (a 19-question interview bank, portfolio project ideas, a skills-to-job-posting checklist). It is available in **English, Ukrainian (Українська), Polish (Polski) and Spanish (Español)**, fully translated including the cheat sheets and career-prep page: pick a language at the bottom of the sidebar, or open the file with `?lang=uk`, `?lang=pl` or `?lang=es`. Code examples stay in English. Progress can be exported to a JSON file and imported again from the sidebar. |
| `1-learning-hub/source/` | Editable sources: `part1.html` (styles and layout), `data.js` / `data2.js` / `data3.js` / `data4.js` / `data5.js` / `data6.js` / `data7.js` (English content, quizzes, exam bank, cheat sheets and career prep; `data4.js` adds the objectives, the deeper sections, the four new framework modules and the extra questions, `data5.js` adds the newest tool modules, hands-on labs, and the cheat-sheets/career pages, `data6.js` adds the test design, security testing and defect reporting modules, `data7.js` adds chatbot and agent security, the bug lab and the study-path links), `i18n.js` (language switching and interface text in all four languages), `i18n/uk-*.js`, `i18n/pl-*.js`, `i18n/es-*.js` (translated content), `app.js` (app logic and exams). When you change English content, update the matching translation files too. Anything that no longer matches falls back to English. Run `npm run build` after editing. |
| `2-design-system/` | The Automation Hub design system. `README.md` is the brand book. `tokens.json` / `tokens.css` hold the colours for light and dark themes, plus type, spacing and radius. `components/` has 13 components, each with a guide and a preview, and `components/bundle.css` has their styles. Open **`components-gallery.html`** to see every component live, with a light/dark toggle. |
| `3-source-documents/` | Your two original documents: the Test Automation study guide (.docx) and the AI Testing research overview (.md). |
| `tools/` | `build-hub.js`: builds the hub. `lib/sources.js`: the shared list of content files. `build-tokens.js`: regenerates every copy of the design tokens from `tokens.json` (`--check` to detect drift). `check-i18n.js`: checks that every translation matches the English structure and lists what is still in English. `check-contrast.js`: checks the documented colour pairs against WCAG 2.2 AA in both themes. `build-question-bank.js`: rewrites `question-bank.md` from the sources. |
| `4-research-and-sources/` | `research-and-sources.md` lists every source per module, the corrections made during research, and the items to double-check. `question-bank.md` has all quiz and exam questions with answers and explanations, for revising offline. |

## What's new (1 January 2027): practice, chatbot security, one source

- **Quizzes can no longer be guessed.** In the sources 188 of 261 single-answer questions had the right answer in second place, so options are now shuffled in quizzes and exams. In two of three questions the right answer was also the longest one: 169 questions have new, more believable options in all four languages, and `check-i18n.js` fails if the hint comes back.
- **Better on phones.** Search and language fields no longer make an iPhone zoom in, and a new test uses the hub on six emulated devices.
- **Tests on GitHub.** Every push and pull request is checked by GitHub Actions.
- **Retry and "My mistakes".** Each module quiz has **Try again** with a new option order. The mixed quiz can be limited to one track or to the questions you got wrong; a mistake you fix leaves the list.
- **Bug lab.** Twelve short tests and configs (Playwright, Cypress, Selenium, GitHub Actions, AI agents), each with one real defect. Click the faulty line, then compare with the fix.
- **One route.** Every study-path step links to its modules and shows which are done, and every module belongs to a step.
- **New module: Securing chatbots and AI agents.** Direct and indirect prompt injection, a harmless attack set with pass criteria, an automated canary test, the OWASP Top 10 for Agentic Applications, and rules for your own testing agents.
- **Updated facts.** OWASP Top 10 for LLM Applications 2026 (new order and names), Playwright 1.66, Cypress 16.7, Selenium 4.55 and its MCP server, GitHub Actions v7, and CT-GenAI in the certification path.
- **Hardening.** A hash-based Content-Security-Policy, stricter validation of saved and imported progress (an out-of-range value used to break the tool picker), and a CI image pinned by digest.
- **Simpler sources.** Five sections that were written twice, with the later version replacing the earlier, now exist once. The two "Boundary value analysis" flashcards are one. `check-i18n.js` now fails the pipeline when a translation does not match; before, it only printed the problem.

The review behind these changes is `4-research-and-sources/qa-review-2027-01-01.md`.

## Earlier (26 October 2026): QA review, three new modules, backup and weak spots

- **Three new modules in Strategy and quality**, each fully translated: **Test design techniques** (equivalence partitions, boundary values, decision tables reduced from 8 combinations to 4 rules, state transitions, pairwise testing, error guessing and charters), **Security testing for QA** (a tester's walk through the OWASP Top 10:2025, header and cookie tests, a two-user authorisation test, dependencies and secrets, impact × likelihood scoring) and **Defect reports and QA reports** (a reproducible defect, severity versus priority, Confirmed / Suspected / Not tested, five final-status rules, a report layout). They add 18 quiz questions, 6 exam questions and 8 flashcards.
- **Export and import progress.** Two sidebar buttons save and restore progress as a JSON file, so it can move between browsers or from the local file to the online copy. Import is validated like any stored data and **merges**: it never removes what is already there.
- **"Worth another look" on Home** lists the modules where a quiz answer was wrong, worst first.
- **Fixed:** the mixed quiz and the flashcard shuffle used a biased `sort(() => Math.random() - .5)` (the first item stayed first 28.7 % of the time instead of 16.7 %); they now use the Fisher-Yates `shuffle`. The API testing module scrolled sideways by 4 px at 320 px because one long inline `code` token could not wrap.
- **New checks:** `npm run check:contrast` (80 colour pairs, both themes) and `npm run test:integrity` (all routes, all languages), both in CI. The smoke test grew from 30 to 45 checks.
- **Docs:** `research-and-sources.md` now lists the sources of the five modules added in September and the three new ones, with a note on what was and was not verified. `4-research-and-sources/qa-review-2026-10-26.md` is the review report behind these changes.

## Earlier (1 October 2026): design and accessibility pass

- **Accessibility.** Skip link and a page-specific title on every view. The mobile menu is `inert` while closed (it used to be tabbable off-screen) and the page behind it is `inert` while open; Escape closes it and returns focus to **Menu**. Quiz answers move focus to their explanation. Exam answer groups are labelled, are a single tab stop, and move with the arrow keys. The low-time timer now shows a "!" and is announced at 5 and 1 minute, and the auto-submit is announced. Touch targets grow to 44px on touch screens, and `prefers-contrast` and forced-colors modes are handled.
- **A running exam survives a reload** (stored per tab in `sessionStorage`, validated on load, cleared when the exam finishes).
- **One source for the design tokens.** `2-design-system/tokens.json` now generates `tokens.css`, the hub's token block and the gallery, via `node tools/build-tokens.js` (`--check` fails on drift). This also fixes the missing `--shadow-raised` in `tokens.css` and the gallery. Motion, z-index and breakpoint tokens were added, and the type scale in the JSON now matches what the hub renders.
- **No more inline styles** in the hub's views or content (replaced by utility classes), and the design-system docs now cover flashcard illustrations and the accessibility rules.

## Earlier (28 September 2026)

- **Two new practice pages.** **Cheat sheets** — a side-by-side Playwright/Cypress/Selenium command reference, a locator-priority quick list, and curated official links grouped by topic. **Career prep** — a 19-question interview bank (foundations, tools & framework design, CI/CD & strategy, behavioural), five portfolio project ideas, and a skills-to-job-posting checklist that links each buzzword back to the module that covers it.
- **Hands-on labs.** The Playwright, Cypress and Selenium modules each gained a step-by-step practical exercise against a real, stable practice site (Playwright's own TodoMVC demo, Cypress's Kitchen Sink app, and *the-internet.herokuapp.com*).
- **Home page** now shows an estimated time remaining to finish every module, next to the existing progress and "continue" prompt.
- **Fully translated.** The two new pages and the three hands-on labs are translated into Ukrainian, Polish and Spanish, same as the rest of the hub. `tools/check-i18n.js` reports full coverage (`197/197` sections) for all three languages.

## Earlier (24 September 2026)

- **Deeper tool modules.** Playwright: network mocking, visual comparisons, the debugging toolkit, Playwright MCP and test agents (planner, generator, healer). Cypress: `cy.intercept()`, component testing, `cy.prompt()`. Selenium: how Selenium 4 fits together (Selenium Manager, BiDi, Grid 4), relative locators with a Java page object, Selenium and AI.
- **Five new modules:** *Beyond the big three* (WebdriverIO, Robot Framework, Cucumber, Appium, Karate, Puppeteer, TestCafe and more, plus how the layers stack), *Katalon*, *Applitools and Visual AI*, *Vibium* and *AI in test automation, hands-on*.
- **Flashcards have pictures.** Every card shows a small diagram (test pyramid, locator target, flaky signal and so on) that works in light and dark mode. 15 new cards cover the new tools.
- 15 new quiz questions. All new content is translated into Ukrainian, Polish and Spanish (`i18n/<lang>-5.js`).
- Fixed: on exam cards the **Start** button could stick out of the card; card footers now wrap (hub and design system).

## Earlier (September 2026)

### More detail in every module

- Every module now opens with a **"What you'll learn"** list.
- **Foundations:** test case vs script vs framework vs pipeline; a worked example of when automation pays back; testing vs checking; a hybrid manual + automated week; the test pyramid, testing trophy and "ice-cream cone" anti-pattern; test doubles (dummy, stub, spy, mock, fake).
- **Tools:**
  - Playwright: the config file line by line, locator priority order, the anatomy of a test (describe, steps, tags).
  - Cypress: the command queue and automatic retries, project layout, `cy.session()`, `data-cy` selectors.
  - Selenium: explicit waits in Java and Python, and which runner to use per language.
  - Comparing the tools: languages and ecosystems, and how to migrate between tools.
  - API testing: a JSON Schema validation example.
- **Framework engineering:** design principles for test code (DAMP, assertions in tests), a TypeScript Page Object, a README template, tags and environments, a GitHub Actions workflow with sharding, and CI quality gates.
- **Strategy and quality:** metrics that show the value of automation, a flaky-test triage workflow, automated accessibility checks with axe, and a quarterly health review.
- **AI testing:** a safe review workflow for AI-generated tests, and metamorphic testing.

### Four new Framework engineering modules

1. **Framework types**: linear, modular, library, data-driven, keyword-driven, BDD and hybrid.
2. **Design patterns**: component objects, Screenplay, builders and factories, API client wrappers, anti-patterns.
3. **Test data management**: strategies, isolation rules, cleanup that survives failures, reproducible generated data.
4. **Building a framework, step by step**: stages with exit criteria, a definition of done, build vs buy, roles.

### Quizzes and exams

- The module quizzes grew from 100 to 164 questions and the exam-only questions from 40 to 65. The flashcards grew from 48 to 63 and the framework checklist from 20 to 25 points.
- The Exams page has a **"How the exams work"** guide. It shows each track's question pool and K-level mix, compares quizzes and exams, explains the scoring rules and suggests a study routine.
- The final exam still has 40 questions, but it now takes 8 from Framework engineering to match that track's larger size.

### Languages

- English, Ukrainian, Polish and Spanish, switchable in place from the sidebar without losing progress.

### Security hardening

- Saved progress is checked when it loads, so corrupted or tampered browser data can't inject content or break a page.
- The language choice only accepts the four known languages, and all user-entered text is escaped before display.

## Notes

- Progress, quiz answers and exam history are saved in the browser you use, per file location. Opening the file from a different folder or browser starts fresh.
- The exam format mirrors ISTQB CTFL (40 questions, 60 minutes, 65% pass mark). The questions cover this hub's topics and are not official ISTQB questions.
- Items marked for double-checking are listed in `4-research-and-sources/research-and-sources.md`.
