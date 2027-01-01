# Sciprise, version 2

Sciprise is a platform where a researcher uploads a research paper, answers
in-depth questions about it, and gets a commercialization pipeline. Tagline:
"From paper to product."

This is version 2: a static site with three landing page designs and a working
assessment tool, now with a consultant layer on top. The 24 questions, the
scoring rules and the verdict rules are unchanged from version 1. All
processing is client-side. Nothing is uploaded to a server. Version 1 is kept
untouched in `../commergator-site-v1-backup/`.

## What is inside

- `index.html`: landing page, design 1 (dark). Dark #1E0B11 background, orange
  #FC5C1C accent.
- `alternative/index.html`: landing page, design 2 (light). White background,
  orange accent, dark text. Same content as design 1.
- `purple/index.html`: landing page, design 3 (purple). Purple #980A80
  background, white text and accents. Different layout and shorter copy than
  design 1: built to the Base44 app dashboard model, with a purple sidebar, a
  greeting, a prompt box, suggestion pills and a templates grid.
- `assets/site.css`: shared layout for all three landing pages.
- `assets/dark.css`: dark theme colours.
- `assets/light.css`: light theme colours.
- `assets/purple.css`: purple theme colours.
- `assets/mark.svg`: simple geometric logo mark.
- `assets/mark-purple.svg`: the logo mark in white and purple, for the purple
  design.
- `app/index.html`: the assessment tool.
- `app/app.js`: all tool logic, including the 24 questions, the scoring rules,
  PDF text extraction, adaptive follow-ups, evidence notes, and save and
  compare.
- `app/consultant.js`: the consultant report: executive summary, analysis per
  dimension grounded in standard business knowledge behind each judgement, experiments
  with pass criteria, the 30-day plan, the risk register, the route and funding
  recommendation, the one-page printable summary, and the compare table.
- `app/app.css`: styling for the tool.

## The tool

Step 1, Upload: choose a PDF. The title, authors, year, venue and abstract
are extracted in the browser with PDF.js from the cdnjs CDN, and shown for the
user to confirm or correct. If the reader cannot load, or the PDF cannot be
read, a clear fallback asks for the details to be pasted by hand. A "Load
fictional example" button loads a clearly labelled fictional paper (a low-cost
cassava drying method) with sample answers pre-filled.

Step 2, Questionnaire: 24 questions, 3 per dimension, across the eight
dimensions (Problem, Solution, Evidence, Readiness, Market, Competition,
Intellectual Property, Path to Market). Each answer is worth 0, 1 or 2 points.
Under each dimension there is an optional evidence notes box for the proof
behind the answers.

Step 3, Follow-ups: one targeted follow-up question appears for every
dimension where any answer scored 0 or 1 point, with a free-text answer box.
They are optional.

Step 4, Consultant report: each dimension score = round(points / 6 x 10), a
whole number 0 to 10. Overall score = mean of the eight dimension scores, to
one decimal place. Verdict rules, in order:

- Licence-ready if overall is 7.0 or higher AND Evidence is 6 or higher AND
  Intellectual Property is 6 or higher.
- Else Validate first if overall is 5.0 or higher.
- Else Build a service, not a product if Solution is 6 or higher AND
  Readiness is 5 or higher.
- Else Not commercializable.

The consultant report shows an executive summary (verdict, strongest
dimensions, biggest blocker, single most important next step), the scores per
dimension with bars, analysis per dimension grounded in standard business knowledge
behind each judgement and the exact next step, the gaps (every dimension below
5 with a specific next action), one experiment with a pass criterion and a time
frame per weak dimension, a 30-day action plan week by week with the first
three steps editable (step, owner, date), a risk register, a route and funding
recommendation with the three questions a funder would ask next, the fifteen-stage
pipeline with tasks and gates and which stages are open or blocked, a one-page
printable summary, and the full scoring detail (each question's points, each
dimension's points, and the verdict rule applied). "Download report" opens the
print view, so the report can be saved as a PDF.

Assessments can be saved in the browser (localStorage) with a name and date,
reopened, and compared two at a time side by side by dimension score. Nothing
is uploaded to a server.

## How to run locally

No build step and no server code. Serve the folder over HTTP and open it:

```
cd sciprise-site
python3 -m http.server 8000
```

Then open `http://localhost:8000/` for the dark landing page,
`http://localhost:8000/alternative/` for the light landing page,
`http://localhost:8000/purple/` for the purple landing page, and
`http://localhost:8000/app/` for the tool. Opening the files directly from
disk also works, except that some browsers block the PDF reader when the page
is opened as a local file, in which case the paste fallback is shown.

## Deployment note

This is a static site. It deploys to Vercel as a plain static project with no
build command and no environment variables. The only external dependency is
PDF.js, loaded from the cdnjs CDN at runtime. Nothing in this project touches
any other project.

## Prices

Prices shown on the landing pages are proposed, not final: free assessment,
$24.50 pipeline report (proposed), $9.50 per month researcher plan (proposed),
institutional subscriptions from $245 per month (proposed).

## Source

Sciprise is a project of the Academic and Grant Writing Enclave.
Founder: Wadzani Dauda Palnam, PhD, D.D., FSPR, FLS.
