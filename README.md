# Commergator, version 1

Commergator is a platform where a researcher uploads a research paper, answers
in-depth questions about it, and gets a commercialization pipeline. Tagline:
"From paper to product."

This is version 1: a static site with two landing page designs and a working
assessment tool. All processing is client-side. Nothing is uploaded to a server.

## What is inside

- `index.html`: landing page, design 1 (dark). Deep navy background, amber accent.
- `alternative/index.html`: landing page, design 2 (light). White background,
  gator green accent, amber highlights. Same content as design 1.
- `assets/site.css`: shared layout for both landing pages.
- `assets/dark.css`: dark theme colours.
- `assets/light.css`: light theme colours.
- `assets/mark.svg`: simple geometric logo mark.
- `app/index.html`: the assessment tool.
- `app/app.js`: all tool logic, including the 24 questions, the scoring rules,
  PDF text extraction and the report.
- `app/app.css`: styling for the tool.

## The tool

Step 1, Upload: choose a PDF. The title and abstract are extracted in the
browser with PDF.js from the cdnjs CDN. If the reader cannot load, or the PDF
cannot be read, a clear fallback asks for the title and abstract to be pasted
by hand. A "Load fictional example" button loads a clearly labelled fictional
paper (a low-cost cassava drying method) with sample answers pre-filled.

Step 2, Questionnaire: 24 questions, 3 per dimension, across the eight
dimensions (Problem, Solution, Evidence, Readiness, Market, Competition,
Intellectual Property, Path to Market). Each answer is worth 0, 1 or 2 points.

Step 3, Report: each dimension score = round(points / 6 x 10), a whole number
0 to 10. Overall score = mean of the eight dimension scores, to one decimal
place. Verdict rules, in order:

- Licence-ready if overall is 7.0 or higher AND Evidence is 6 or higher AND
  Intellectual Property is 6 or higher.
- Else Validate first if overall is 5.0 or higher.
- Else Build a service, not a product if Solution is 6 or higher AND
  Readiness is 5 or higher.
- Else Not commercializable.

The report shows the scores per dimension with bars, the overall score, the
verdict with the rule that produced it, the gaps (every dimension below 5 with
a specific next action), the six-stage pipeline with tasks and gates and which
stages are open or blocked, and the full scoring detail (each question's
points, each dimension's points, and the verdict rule applied). "Download
report" opens the print view, so the report can be saved as a PDF.

## How to run locally

No build step and no server code. Serve the folder over HTTP and open it:

```
cd commercgator-site
python3 -m http.server 8000
```

Then open `http://localhost:8000/` for the dark landing page,
`http://localhost:8000/alternative/` for the light landing page, and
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
$49 pipeline report (proposed), $19 per month researcher plan (proposed),
institutional subscriptions from $490 per month (proposed).

## Source

Commergator is a project of the Academic and Grant Writing Enclave.
Founder: Wadzani Dauda Palnam, PhD, D.D., FSPR, FLS.
