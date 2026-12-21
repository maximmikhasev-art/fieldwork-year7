# Fieldwork Year 7

[Open the learning platform](https://maximmikhasev-art.github.io/fieldwork-year7/)

An independent Year 7 learning platform for Mathematics, Physics, Chemistry, Biology, English, Geography, History, ICT, Arabic, Art & Design and Drama. The source, assets and build live in this repository. All activities run inside one web page with one profile, one set of preferences and one progress record. No other education site needs to be open.

## Homework and learning studios

On **Today**, type a familiar term into **Find a lesson** or select **All 44 studios**. A pupil can also open any subject and see its studio list. The suggested activity changes each day and **Another idea** changes it immediately. A returning pupil gets a **Continue** button. All sections are available from the start.

The earlier topic cards are useful for quick revision. However, checking an answer alone gives little practice in showing working, deciding which evidence supports a claim, or redrafting a piece of writing. We used first-semester assignments and presentations to identify these gaps. The studios use fresh examples and diagrams. They do not require the original worksheets, accounts or links.

| Subject | Studios | What a pupil can investigate |
| --- | ---: | --- |
| Mathematics | 7 | Read symbols, collect terms, cancel factors, use index laws, substitute negative numbers, group fractions and reverse a formula. |
| Physics | 4 | Balance forces, change a turning effect, compare speeds and plot a journey that includes a stop and a return. |
| Chemistry | 3 | Find an element, compare particle arrangements and count atoms in a formula. |
| Biology | 3 | Check signs of life, weigh evidence about viruses and classify a specimen using clues. |
| English | 5 | Compare viewpoints, interpret imagery, connect clauses, place apostrophes and improve a first draft. Original practice texts support class reading. |
| Geography | 4 | Trace migration, calculate an urban share, compare access to services and design a greener city. |
| History | 3 | Follow trade across the Silk Roads, question an account of Marco Polo and plan a short film about an invention. |
| ICT | 6 | Organise files, format a document, select cells, build formulas, compare functions and use a lookup. |
| Arabic | 3 | Extend practice through descriptions, times and directions. This is additional material beyond the sample assignments. |
| Art & Design | 3 | Compare viewpoints, make a Cubist composition and explain curatorial choices. |
| Drama | 3 | Communicate with gesture, plan a silent film and test the timing of title cards. |

### How to use a studio

1. **Experiment** with one variable. For example, search for “substitution”, select **Substitute negative numbers** and choose **Try your own numbers**. For a = 3, x = −4 and b = 1, compare ax² + b with (ax)² + b. Ask what the square applies to. The two results are 49 and 145. The journey graph and spreadsheet also accept a pupil's own data.
2. Open **Worked example**. Read one step, predict the next move and reveal it. A pupil can show all steps at once or return to the model.
3. **Practise** in untimed sets of three. A correct answer earns a star even after a correction. Completing a studio round earns a badge. The journal distinguishes answers solved first time without help. **New round** gives further examples. **Mix 3 questions** prioritises unfamiliar skills and those that needed help, and rotates older material back in. Practice banks are finite and will eventually repeat.
4. **Create** a response, check it against the criteria, revise it and keep it in **My journal**. Writing supports first-draft comparison. Art and Drama include a drawing pad. Pupils can print their work for discussion. The pupil assesses the creative work. A teacher or parent should review the quality of reasoning, language and visual choices. A badge shows participation.

These examples cover selected skills. A class test may require other topics, assigned reading, practical work or full desktop software. Keep the class revision list alongside **Test prep**. Project paths and topic cards remain available in the original nine subjects. Art & Design and Drama start with three studios each.

### Maintaining studio content

Edit the appropriate subject pack in `year7/studio*.js`. Each entry supplies a stable ID, a subject, named controls, a model, worked steps, a question generator, a creative brief and criteria. Keep the order of choices and existing question indices stable so that a saved activity reopens consistently. Add aliases for common homework terms to `extrasById` in `year7/studios.js`. Register any new pack in `year7/build.py` for both editions. The separate pupil tools live in `year7/ownNumbers.js`, `year7/ownGraph.js` and `year7/ownSheet.js`.

The shared profile stores studio progress, instrument values, drafts and compact drawing strokes under `state.studios`. The cleaner in `year7/studios.js` also handles older profiles without this field. No extra login or service is required. Long portfolios and drawings can approach the online size limit described below. Back up work regularly.

After building both editions, run the following checks in addition to the path tests. The browser checks need Python Playwright and Chromium. Set CHROME to an existing Chromium executable if needed. The online test uses simulated devices and an in-memory service.

```sh
npm run build
npm run build:offline
npm test
python3 year7/tests/studios.py
python3 year7/tests/instruments.py
python3 year7/tests/online.py
```

## Project paths

Choose **Guest** and add a nickname on a trusted device. Select a subject and a learning path. The four steps can be taken in any order. A completed step has a tick. The highlighted step suggests what to do next. A pupil can also jump straight to a project, open a short topic explanation or add topics to **Test prep**.

| Step | Pupil action | Saved evidence |
| --- | --- | --- |
| Explore | Experiment with a model, explain the idea and solve a challenge | Journal work, clues used and optional reflection |
| Practise | Put three pieces into a meaningful order in two puzzles | A practice star and a choice of exhibition skies |
| Create | Make, test or revise something specific to the subject | An exhibit and up to two versions |
| Review | Answer a question without prompts | First attempts, corrections and later practice shown separately |

Completing the four steps, including a correct review answer, earns a path stamp. A stamp is a participation milestone. It does not certify mastery of the unit. Completing the guided activities in a subject earns a subject badge. The journal and fair contain no public rankings.

**Examples** include aligning a supercar wheel, testing forces on a beach buggy, comparing weather records, checking historical claims, designing a route through a reef and editing bilingual signs. Six mathematical paths also have extended builds. In these, five correct calculations earn a stage, including when a hint was used. A displayed solution does not give build credit. Independent answers and help are counted separately.

## Pupil saves

Local saving is automatic. Anyone sharing a browser can select a saved nickname. Use a nickname, avoid personal details in notes and use a trusted browser. Private browsing or clearing browser data can remove local work. Files created by **Move or back up my progress** contain a nickname and unencrypted work. Keep files private.

For another device, select a named profile, choose **Online saving**, confirm permission, save online and keep the private Year 7 pass. On a second trusted device open **Online saving** and enter the pass once. After linking, use the nickname. Wait for “Saved on this device and online” before switching. If two copies differ, compare the summaries and select the preferred copy. If a pass is lost and no linked browser remains, the profile cannot be recovered by name. Above 128 KiB of profile data use a local backup. The offline edition supports local saving and backup files.

**Earlier work is optional.** From the profile menu open **Bring work from an earlier edition**. An earlier hub save is copied into a new local profile. A chosen earlier Maths record can be copied once into a named Year 7 profile. Preview the copy first. For overlapping maths records the importer keeps higher counts, the current in-progress session and current experiment settings. It does not sum overlapping counts or replace earlier saves. Link the new copy separately for online use. Earlier passes are never used as the new pass.

## Scope for teachers

There are 26 interactive learning paths, 78 guided stages, 52 ordering puzzles and 156 review questions. The supporting topic bank has 378 subject cards and 28 extension cards. Topic cards are shorter than paths. Some require a teacher to choose materials. A practice round and a self-rating do not count as an independent check.

The school’s teaching sequence and test list determine the scope of a particular test. This independent resource draws on public [school information](https://mis.edu.om/secondary), [Cambridge Lower Secondary](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-lower-secondary/curriculum/) and [English curriculum programmes](https://www.gov.uk/government/collections/national-curriculum). It is not an official school or awarding-body product. Each card includes its own curriculum reference under **About this topic**. Confirm the class text and language route with the teacher.

## Accessibility and engagement

Pupils can use touch or keyboard, select larger text, increase contrast, reduce decorative artwork, turn sound on or off and choose gentle transitions. Models have explicit instructions and ordering tiles can be tapped individually. There is no timed answer deadline, daily penalty, public leaderboard or paid reward. Small sets, immediate explanations, predictable navigation and saved drafts are designed to lower the cost of returning after a break. The objective is to help the learner reason and try again. Effectiveness for individual pupils requires classroom observation.

## Source and hosting

Run from the repository root with Python 3.10+ and Node 22+.

```sh
npm run build
python3 -m http.server 8080
```

Open the root page on port 8080. No package installation is required to build. For a single portable HTML file run `npm run build:offline`. It creates `year7/Fieldwork_Year_7_Expanded.html`. GitHub Pages serves the main branch from its root with .nojekyll. Commit the generated index.html together with any modified source and assets. To roll back a release, revert the release commit, rebuild, verify and push a normal commit. Preserve saved IDs and the storage format across releases.

| Area | Source |
| --- | --- |
| Build, templates and common navigation | year7/build.py, shell.html, shell.css, app.js |
| Subject catalogue, steps, pathways and artwork | year7/catalogue.js, journey.js, journey.css, art, fonts |
| Ordering and topic links | year7/sequenceBank.js and links.js |
| Practical projects and exhibition | year7/fair.js, playScience.js, playWords.js, playTech.js, photo.js and engProjects.js |
| Worked examples, topic selection and practice | year7/data, scope.js, checks.js and teaching.js |
| Maths models, adaptive practice and visual tests | year7/engLessons.js, engPractice.js, src/engine.js, models.js, projects.js, units-a.js, units-b.js, test-bench.js, project-art.js and public/art/manual |
| Profiles, transfer, compatibility | year7/app.js, transfer.js, connect.js and engImport.js |
| Encrypted synchronisation | src/cloud-config.js, cloud.js, pupil-sync.js and backend |

**To edit a card**, edit the relevant JSON subject file. Each topic has a strand, title, level, reference codes, source keys, idea, task and model response. Preserve the exact subject filename and title because those determine saved IDs. For a first step, add a firstMoves entry by title containing a question, correct answer, distractor and explanation. Check that links.js still resolves all 26 worked examples. For a path, use an existing subject file as a pattern, register three guided steps and three checks, add three transfer checks, two ordering puzzles and a mission with bounded state and two working example solutions. The build and browser tests check these contracts.

**Online saving** uses the existing account-owned Cloudflare Worker and D1 service. The shared Worker accepts encrypted records and checks the revision before writes. This site's storage keys start with fieldwork.year7. Its key derivation uses fieldwork-year7/progress/v1/. Both are separate from the earlier editions. GitHub Pages projects on the same owner domain share a browser origin, so different storage names prevent accidental collisions but do not form separate browser security boundaries. The app never needs to fetch assets or code from the previous repositories. Keep trusted content only on this origin. The earlier import clients are read-only in the import workflow.

The production Worker is already running. No Worker deployment is part of a website update. For a separate installation use a new Worker name and database, apply backend/migrations/0001_profiles.sql to the new D1 database, bind DB, configure ALLOWED_ORIGINS in backend/wrangler.jsonc, and set the endpoint and trusted origin in src/cloud-config.js before rebuilding. Keep credentials out of commits. Use a different service for independent testing. Hosted availability and limits depend on the free service providers.

## Verification

Run `npm test` for the calculation, content, persistence and sync suites. Build the offline edition, install Python Playwright with Chromium, then run the browser tests.

```sh
npm run build:offline
python3 -m pip install playwright
python3 -m playwright install chromium
for suite in full journey practice fair checks topics rounds online
do
  python3 "year7/tests/$suite.py" || exit 1
done
```

The tests use disposable browser profiles. The online test uses a simulated record service. To test a deployment use a new synthetic record, restore it in a second browser, verify a draft answer, then remove only the synthetic record.

## Finding work and earning rewards

Open any subject to see all learning paths and all short tasks under their area headings. The jump buttons scroll within the page. The search and filter screen remains optional. Choosing Topics from a short task returns to its original position.

Each path holds 12 stars. Three are for the exploration steps, two for ordering puzzles, one for creating an exhibit and six for correctly answering different review questions. A corrected answer can earn the star. The review history records first attempts separately. Completing the four parts earns a path stamp, even when there are additional review questions to practise.

A short topic has one practice star for comparing work and choosing a self-assessment. Both responses count. Visiting all tasks and self-assessing them earns an area badge. Revisiting a topic and checking work on another day earns a return badge. These recognise participation. There are 67 areas across the nine core subjects. The journal also records completed first steps. Marks are derived from saved work and cannot be multiplied by pressing the same control again. Round stars still light the fair.

Run year7/tests/subject_map.py and year7/tests/rewards.py against the web build to verify these behaviours.

## Turtle Bay

On **Today**, choose **Start adventure**. Pupils with a current learning path will see the adventure just below their existing activity. The bay is a fictional setting on the coast of Oman. Its archive, light readings and survey data are invented classroom examples. They have no role in school grading.

| Investigation | How one decision leads to another |
| --- | --- |
| The wadi | Survey a downhill route in Geography. In Chemistry, separate the sand from the sample. The remaining silt changes the light available to plants in Biology. |
| The beacon | Tilt a solar panel in Physics. Calculate the energy left for the lamp in Mathematics. Use that budget to programme a signal in ICT. |
| The museum | Interpret a repair slip in History. Choose a chronological story or flashback in English. In Arabic, direct visitors to the first display in that story. |

Start at any landmark. Each solved step changes the panorama and earns one star. The profile remembers control positions, clues and solutions. A replay keeps the previous result and its stars until the new investigation is complete. The new solution then becomes the record. The **Bay map** shows all three chapters and links to the subjects. A first topic or path star in a subject also adds a flag to the dhow, including stars earned before this release.

Choose **Play scene** after each investigation. A fourth scene and crest unlock after all nine stages. Each scene lasts six seconds, with a stop control and a static before-and-after comparison. Focus view, Still scenes and the device setting for reduced motion keep films still. Gentle transitions separately enables short movement in models. The signal appears as a diagram, without flashing lights.

To maintain the adventure, edit the stage definitions in year7/coastWater.js, coastBeacon.js and coastMuseum.js. Keep choice positions stable because profiles save indices. Each check receives the current choices and the preceding validated solutions. Update the save migration in year7/expedition.js before changing valid answers. The illustration and motion are in year7/coast.js and year7/coast.css. Both builds include all artwork without a network dependency.

Build the web edition and run the additional checks from the repository root.

```sh
npm run build
for suite in expedition subject_map discover rewards
do
  python3 "year7/tests/$suite.py" || exit 1
done
```
