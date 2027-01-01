/* Sciprise assessment tool, version 2.
   All processing is client-side. Nothing is uploaded to a server.
   Scoring: each dimension has 3 questions, max 6 points.
   Dimension score = round(points / 6 * 10), a whole number 0 to 10.
   Overall score = mean of the 8 dimension scores, to one decimal place.
   Verdict rules, in order:
     (a) Licence-ready if overall is 7.0 or higher AND Evidence is 6 or higher AND IP is 6 or higher.
     (b) Else Validate first if overall is 5.0 or higher.
     (c) Else Build a service, not a product if Solution is 6 or higher AND Readiness is 5 or higher.
     (d) Else Not commercializable.
*/
(function () {
  'use strict';

  var PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var PDFJS_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  /* The 24 questions, 3 per dimension. Option order is 2 points, then 1, then 0. */
  var QUESTIONS = [
    {
      id: 'problem', name: 'Problem',
      questions: [
        { q: 'Who exactly suffers this problem?', options: [
          { t: 'A named group I can contact', p: 2 },
          { t: 'A broad group, not yet named', p: 1 },
          { t: 'Not sure who suffers', p: 0 } ] },
        { q: 'How do the sufferers cope today?', options: [
          { t: 'They pay for a workaround or spend significant time', p: 2 },
          { t: 'They manage with difficulty', p: 1 },
          { t: 'They do nothing, or I do not know', p: 0 } ] },
        { q: 'How do you know the pain is real?', options: [
          { t: 'I observed it directly or measured it', p: 2 },
          { t: 'People told me about it', p: 1 },
          { t: 'It follows from the literature', p: 0 } ] }
      ]
    },
    {
      id: 'solution', name: 'Solution',
      questions: [
        { q: 'What does the paper offer that is better?', options: [
          { t: 'A clear, specific improvement over the current way', p: 2 },
          { t: 'An improvement, but not yet specific', p: 1 },
          { t: 'A new result with no clear use', p: 0 } ] },
        { q: 'Compared with what would the buyer use instead?', options: [
          { t: 'I can name the alternative and its weakness', p: 2 },
          { t: 'I know roughly what they use', p: 1 },
          { t: 'I have not compared it', p: 0 } ] },
        { q: 'Is the advantage proven or claimed?', options: [
          { t: 'Proven by a test or measurement', p: 2 },
          { t: "Shown in the paper's results", p: 1 },
          { t: 'Claimed, not yet tested', p: 0 } ] }
      ]
    },
    {
      id: 'evidence', name: 'Evidence',
      questions: [
        { q: 'Has any buyer paid, piloted, pre-ordered or changed behaviour because of this?', options: [
          { t: 'Yes, at least one has', p: 2 },
          { t: 'They showed interest but did nothing', p: 1 },
          { t: 'No buyer contact yet', p: 0 } ] },
        { q: 'How many potential buyers have you spoken to about this?', options: [
          { t: 'Five or more', p: 2 },
          { t: 'One to four', p: 1 },
          { t: 'None', p: 0 } ] },
        { q: 'What did the last test with a real user show?', options: [
          { t: 'It confirmed the value', p: 2 },
          { t: 'Mixed or unclear', p: 1 },
          { t: 'No test with a real user yet', p: 0 } ] }
      ]
    },
    {
      id: 'readiness', name: 'Readiness',
      questions: [
        { q: 'What technology readiness level is this at?', options: [
          { t: 'TRL 7 to 9, proven in use', p: 2 },
          { t: 'TRL 4 to 6, validated in a relevant setting', p: 1 },
          { t: 'TRL 1 to 3, concept or laboratory only', p: 0 } ] },
        { q: 'Who will do the work to take this forward?', options: [
          { t: 'A named team with time available', p: 2 },
          { t: 'Me, part-time, plus others to find', p: 1 },
          { t: 'No one yet', p: 0 } ] },
        { q: 'What exists beyond the paper?', options: [
          { t: 'A prototype, pilot or working version', p: 2 },
          { t: 'Data and methods ready to build on', p: 1 },
          { t: 'Only the paper', p: 0 } ] }
      ]
    },
    {
      id: 'market', name: 'Market',
      questions: [
        { q: 'Can you name one beachhead segment, buyers who know each other?', options: [
          { t: 'Yes, named with a size I can state', p: 2 },
          { t: 'A segment in mind, size unknown', p: 1 },
          { t: 'No, the market is everyone', p: 0 } ] },
        { q: 'What will buyers pay?', options: [
          { t: 'Tested with real buyers', p: 2 },
          { t: 'Estimated from similar products', p: 1 },
          { t: 'Not considered yet', p: 0 } ] },
        { q: 'How would you reach the first ten buyers?', options: [
          { t: 'I can name them and how to reach them', p: 2 },
          { t: 'Through a channel I know', p: 1 },
          { t: 'I do not know yet', p: 0 } ] }
      ]
    },
    {
      id: 'competition', name: 'Competition',
      questions: [
        { q: 'What would the buyer use if this did not exist?', options: [
          { t: 'A named alternative with known weaknesses', p: 2 },
          { t: 'A rough idea of the alternative', p: 1 },
          { t: 'Nothing, or I do not know', p: 0 } ] },
        { q: 'What durable edge protects this?', options: [
          { t: 'A named edge: patent, data, network, know-how', p: 2 },
          { t: 'An edge that may not last', p: 1 },
          { t: 'No edge identified', p: 0 } ] },
        { q: 'Could a rival copy this easily?', options: [
          { t: 'No, it would take time, rights or data they lack', p: 2 },
          { t: 'Partly, some parts are easy to copy', p: 1 },
          { t: 'Yes, easily', p: 0 } ] }
      ]
    },
    {
      id: 'ip', name: 'Intellectual Property',
      questions: [
        { q: 'Who owns the intellectual property?', options: [
          { t: 'Established, and I know my rights', p: 2 },
          { t: 'Probably the university or a funder, not yet confirmed', p: 1 },
          { t: 'Unknown', p: 0 } ] },
        { q: 'Has it been disclosed to the technology transfer office?', options: [
          { t: 'Yes, disclosed', p: 2 },
          { t: 'Not disclosed yet', p: 1 },
          { t: 'No, and I have not thought about it', p: 0 } ] },
        { q: 'Has freedom to operate been checked?', options: [
          { t: 'Yes, checked', p: 2 },
          { t: 'Partly, or planned', p: 1 },
          { t: 'No', p: 0 } ] }
      ]
    },
    {
      id: 'path', name: 'Path to Market',
      questions: [
        { q: 'Which route will this take?', options: [
          { t: 'Chosen: licence, spin-out or service, with a reason', p: 2 },
          { t: 'Leaning to one route', p: 1 },
          { t: 'Not decided', p: 0 } ] },
        { q: 'Who must agree for this to move?', options: [
          { t: 'Named decision makers', p: 2 },
          { t: 'Some known', p: 1 },
          { t: 'Unknown', p: 0 } ] },
        { q: 'What are the first three steps?', options: [
          { t: 'Named, with owners and dates', p: 2 },
          { t: 'Roughly known', p: 1 },
          { t: 'Not planned', p: 0 } ] }
      ]
    }
  ];

  /* Next action for each dimension when it scores below 5. */
  var NEXT_ACTIONS = {
    problem: 'Interview five people who suffer the problem and record what it costs them in time or money.',
    solution: 'Write the improvement in one sentence and name the alternative it beats.',
    evidence: 'Get one buyer to pay, pilot or pre-order, or run a test with a real user.',
    readiness: 'Name the team and the time available, and list what exists beyond the paper.',
    market: 'Name one beachhead segment, its size, and how to reach the first ten buyers.',
    competition: 'Name the alternative buyers use today and the durable edge that protects this.',
    ip: 'Confirm who owns the IP, disclose it to the technology transfer office, and check freedom to operate.',
    path: 'Choose the route, name the decision makers, and set the first three steps with owners and dates.'
  };

  /* Adaptive follow-up questions, version 2. Shown for a dimension when
     any of its 3 core questions scored 0 or 1 point. */
  var FOLLOW_UPS = {
    problem: 'What is stopping you from speaking to a sufferer this week, and who exactly would you speak to?',
    solution: 'Name the one alternative buyers use today and the one way your paper beats it.',
    evidence: 'Name one buyer you could test this with in the next 14 days.',
    readiness: 'What is the one thing that would move this from paper to prototype?',
    market: 'Name the beachhead segment in one sentence, with a number.',
    competition: 'What would it cost a rival to copy this, in time or money?',
    ip: 'Who must you ask to confirm ownership, and when will you ask?',
    path: 'What is the first step, who owns it, and by when?'
  };

  var STORAGE_KEY = 'sciprise-assessments-v1';

  /* The fifteen pipeline stages. */
  var STAGES = [
    { n: 1, name: 'Opportunity Assessment',
      tasks: 'Complete the eight-dimension assessment. Record the verdict and the gaps.',
      owner: 'The researcher.', timeframe: '1 week.', cost: 'Free.',
      gate: 'Verdict issued. A Not commercializable verdict stops the pipeline here.' },
    { n: 2, name: 'Intellectual Property Protection',
      tasks: 'Confirm who owns the IP. Disclose it to the technology transfer office. Check freedom to operate. File where justified.',
      owner: 'Researcher with the technology transfer office.', timeframe: '2 to 4 weeks.', cost: 'Mostly time; filing costs vary by field and country.',
      gate: 'IP position documented before any pitch or publication.' },
    { n: 3, name: 'Customer Validation',
      tasks: 'Name the beachhead. Interview buyers with Mom Test rules. Test willingness to pay.',
      owner: 'The researcher.', timeframe: '2 to 4 weeks.', cost: 'Mostly time.',
      gate: 'Named buyers show behavioural evidence, not opinions.' },
    { n: 4, name: 'Proof of Concept',
      tasks: 'Build the smallest testable prototype or run a pilot with a real user. Measure against a stated result.',
      owner: 'Researcher and team.', timeframe: '1 to 3 months.', cost: 'Varies by field; keep it to the smallest test that proves the claim.',
      gate: 'The pilot meets its stated pass threshold.' },
    { n: 5, name: 'Business Model Development',
      tasks: 'Map the nine-block canvas. Set the price from buyer evidence. Choose the route: licence, spin-out or service. Decide which funding fits which stage: grants, angels, venture capital.',
      owner: 'Researcher with the technology transfer office or founders.', timeframe: '1 to 3 months.', cost: 'Mostly time; legal and filing costs as advised.',
      gate: 'The model covers its costs at a price buyers accept, and the funding plan names the routes to reach launch.' },
    { n: 6, name: 'Grant Funding',
      tasks: 'List the grants that fit the stage and field. Match each grant’s rules and deadlines. Write the application from the evidence. Track decisions.',
      owner: 'Researcher with the technology transfer office or grants office.', timeframe: '1 to 3 months per application; decisions take months.', cost: 'Mostly time; no equity given up.',
      gate: 'At least one grant applied for with the evidence pack ready, or one grant won to fund the next stage.' },
    { n: 7, name: 'Angel Investment',
      tasks: 'Build the one-page summary and the short deck from the validation evidence. List angels who invest in the field and stage. Get warm introductions. Answer diligence.',
      owner: 'Researcher and founders.', timeframe: '2 to 4 months.', cost: 'Mostly time; legal costs for the investment documents.',
      gate: 'A term sheet or a committed angel cheque, with IP and ownership clean for diligence.' },
    { n: 8, name: 'Commercial Launch',
      tasks: 'Ship the first version. Onboard the first ten buyers. Collect proof and testimonials.',
      owner: 'The team.', timeframe: '1 to 2 months.', cost: 'Launch costs vary; keep the launch to the beachhead only.',
      gate: 'Ten paying users, or the beachhead target, using it, with a repeatable onboarding.' },
    { n: 9, name: 'Go-to-Market',
      tasks: 'Set the positioning and the messaging from buyer language. Choose two channels that reach the beachhead. Publish proof. Generate demand.',
      owner: 'The team, or a marketing lead.', timeframe: '2 to 3 months, then ongoing.', cost: 'Mostly time plus channel spend as tested.',
      gate: 'A steady flow of qualified enquiries from the beachhead, at a known cost per enquiry.' },
    { n: 10, name: 'Sales',
      tasks: 'Run a simple sales process: qualify, demo, pilot, close. Put pricing in writing. Set up distribution. Agree contracts and terms.',
      owner: 'The team, or a sales lead.', timeframe: '2 to 3 months, then ongoing.', cost: 'Mostly time; sales tools as needed.',
      gate: 'A repeatable close: the same steps win the next three customers, and revenue covers the cost of winning them.' },
    { n: 11, name: 'Operations and Customer Success',
      tasks: 'Deliver and onboard. Answer support within stated times. Measure satisfaction and retention. Fix what breaks. Collect proof for the next sale.',
      owner: 'The team, or an operations and customer lead.', timeframe: 'Ongoing from the first sale.', cost: 'Support time plus delivery costs, covered by revenue.',
      gate: 'Customers stay and renew, or reorder, at the target rate, and the support load is known and staffed.' },
    { n: 12, name: 'Venture Capital',
      tasks: 'Build the investor list: funds that invest in the field, stage and geography. Prepare the data room: IP, evidence, traction, financials. Take meetings. Qualify the right partner, not just any cheque.',
      owner: 'Founders and the leadership team.', timeframe: '3 to 6 months.', cost: 'Time plus legal and data-room costs.',
      gate: 'A shortlist of funds in active discussion, with the data room complete.' },
    { n: 13, name: 'Fundraising',
      tasks: 'Build the deck and the financial model. Run the investor pipeline. Negotiate the term sheet: valuation, control, milestones. Close legally and get the money in the bank. Report to investors.',
      owner: 'Founders with legal counsel.', timeframe: '3 to 6 months per round.', cost: 'Legal and advisory costs, paid from the round.',
      gate: 'The round closes with the money in the bank and the milestones it funds named.' },
    { n: 14, name: 'Scaling',
      tasks: 'Hire and systematise: playbooks and OKRs. Enter the next segment or geography. Build partnerships and distribution at scale. Protect the edge.',
      owner: 'The leadership team.', timeframe: '6 to 12 months per expansion step.', cost: 'Funded from revenue and the raised round; each step needs its own business case.',
      gate: 'Each expansion meets its named metric before the next one starts.' },
    { n: 15, name: 'Maturity and Exit',
      tasks: 'Keep the edge: IP, data, network, know-how. Grow the portfolio or licence the technology. Prepare the exit options: acquisition, merger, public listing, or handover to a sustaining team. Measure the lasting impact.',
      owner: 'The leadership team with the board.', timeframe: 'Ongoing; exit when the terms are right.', cost: 'Advisory costs for an exit.',
      gate: 'The venture sustains itself from revenue, or the exit meets the agreed terms and the impact is recorded.' }
  ];

  /* Fictional example paper, clearly labelled fictional. */
  var EXAMPLE = {
    title: 'Low-Cost Solar Drying of Cassava Chips for Smallholder Farmers in West Africa (fictional example)',
    authors: 'Fictional example',
    year: '',
    venue: 'Fictional example',
    abstract: 'Fictional example. This study tests a low-cost solar dryer built from local materials for drying cassava chips. In field tests with farming households, drying time fell from three days in the open sun to one day, and mould losses fell by half. The study asks whether the dryer can become a product for smallholder farmers.',
    answers: [2, 2, 1, 2, 1, 1, 1, 1, 0, 2, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1]
  };

  /* Second fictional example paper, clearly labelled fictional.
     A perovskite solar cell material. Its answers score Licence-ready,
     so users see a different verdict and all fifteen stages open. */
  var EXAMPLE_SOLAR = {
    title: 'A Stable Perovskite Solar Cell Material with Improved Efficiency for Hot Climates (fictional example)',
    authors: 'Fictional example',
    year: '',
    venue: 'Fictional example',
    abstract: 'Fictional example. This study reports a perovskite solar cell material that holds its efficiency in hot climates. In laboratory tests the cells reached 24.1 percent efficiency and kept more than 90 percent of that efficiency after 1,000 hours at 85 degrees Celsius. A patent application has been filed, and a solar panel manufacturer has piloted the material in a small production run. The study asks whether the material can be licensed for commercial production.',
    answers: [2, 2, 2, 2, 2, 1, 2, 1, 2, 2, 2, 1, 2, 2, 1, 2, 1, 2, 2, 2, 1, 2, 2, 1]
  };

  /* Real example: Jinek et al. 2012, Science. A real published paper whose
     finding was commercialised as Casgevy, the first CRISPR medicine.
     The abstract below is a summary in our own words, not the paper's
     abstract. Its answers reflect the real history and score Licence-ready. */
  var EXAMPLE_CRISPR = {
    title: 'A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity (Jinek et al., 2012, real example)',
    authors: 'Martin Jinek, Krzysztof Chylinski, Ines Fonfara, Michael Hauer, Jennifer A. Doudna and Emmanuelle Charpentier',
    year: '2012',
    venue: 'Science, 337(6096), 816-821. DOI: 10.1126/science.1225829',
    abstract: 'Real example. In 2012, Jinek and colleagues showed that the Cas9 protein could be programmed with a single guide RNA to cut DNA at a chosen site. That finding became the basis of CRISPR gene editing, and of Casgevy, the first CRISPR medicine, approved in 2023 for sickle cell disease and beta thalassemia.',
    answers: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 1, 2, 2, 2]
  };

  /* Real example: Kariko et al. 2005, Immunity. A real published paper whose
     finding was commercialised as the mRNA COVID-19 vaccines Comirnaty and
     Spikevax. The abstract below is a summary in our own words, not the
     paper's abstract. Its answers reflect the real history and score
     Licence-ready. The two 1s are Competition (rival mRNA platforms exist)
     and Intellectual Property (Moderna sued Pfizer and BioNTech in 2022). */
  var EXAMPLE_MRNA = {
    title: 'Suppression of RNA recognition by Toll-like receptors: the impact of nucleoside modification and the evolutionary origin of RNA (Kariko et al., 2005, real example)',
    authors: 'Katalin Kariko, Michael Buckstein, Houping Ni and Drew Weissman',
    year: '2005',
    venue: 'Immunity, 23(2), 165-175. DOI: 10.1016/j.immuni.2005.06.008',
    abstract: 'Real example. In 2005, Kariko and Weissman showed that swapping uridine for pseudouridine in synthetic mRNA stops the immune system treating it as foreign. That finding became the basis of mRNA medicines, and of the COVID-19 vaccines Comirnaty and Spikevax, first authorised in December 2020.',
    answers: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 1, 2, 2, 2]
  };

  /* Real example: Brin and Page 1998, Computer Networks and ISDN Systems.
     A real published paper whose finding was commercialised as Google
     Search. The abstract below is a summary in our own words, not the
     paper's abstract. Its answers reflect the real history and score
     Licence-ready. The one 1 is Competition (rivals can copy link-based
     ranking in part). Freedom to operate was settled by the Stanford
     exclusive licence, so Intellectual Property scores 2 on all three
     questions. */
  var EXAMPLE_PAGERANK = {
    title: 'The anatomy of a large-scale hypertextual Web search engine (Brin and Page, 1998, real example)',
    authors: 'Sergey Brin and Lawrence Page',
    year: '1998',
    venue: 'Computer Networks and ISDN Systems, 30(1-7), 107-117. DOI: 10.1016/S0169-7552(98)00110-X',
    abstract: 'Real example. In 1998, Brin and Page showed that a web page can be ranked by the links that point to it, with a vote from an important page counting for more. That finding became PageRank, and Google Search, which still handles about nine in ten searches worldwide.',
    answers: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2]
  };

  /* Pure scoring functions. */

  function dimensionScore(points) {
    return Math.round(points / 6 * 10);
  }

  function byId(dimensions, id) {
    for (var i = 0; i < dimensions.length; i++) {
      if (dimensions[i].id === id) return dimensions[i];
    }
    return null;
  }

  /* answerPoints: array of 24 numbers (0, 1 or 2) in question order. */
  function computeScores(answerPoints) {
    var dimensions = [];
    var total = 0;
    for (var d = 0; d < QUESTIONS.length; d++) {
      var pts = 0;
      for (var q = 0; q < 3; q++) pts += answerPoints[d * 3 + q];
      var score = dimensionScore(pts);
      dimensions.push({ id: QUESTIONS[d].id, name: QUESTIONS[d].name, points: pts, score: score });
      total += score;
    }
    var overall = Math.round(total / dimensions.length * 10) / 10;
    var evidence = byId(dimensions, 'evidence').score;
    var ip = byId(dimensions, 'ip').score;
    var solution = byId(dimensions, 'solution').score;
    var readiness = byId(dimensions, 'readiness').score;
    var verdict, rule, key;
    if (overall >= 7.0 && evidence >= 6 && ip >= 6) {
      key = 'licence';
      verdict = 'Licence-ready';
      rule = 'Overall score 7.0 or higher, with Evidence 6 or higher and Intellectual Property 6 or higher.';
    } else if (overall >= 5.0) {
      key = 'validate';
      verdict = 'Validate first';
      rule = 'Overall score 5.0 or higher, but the Licence-ready conditions were not met.';
    } else if (solution >= 6 && readiness >= 5) {
      key = 'service';
      verdict = 'Build a service, not a product';
      rule = 'Overall score below 5.0, but Solution is 6 or higher and Readiness is 5 or higher.';
    } else {
      key = 'no';
      verdict = 'Not commercializable';
      rule = 'Overall score below 5.0, and the service conditions were not met.';
    }
    return { dimensions: dimensions, overall: overall, verdict: verdict, verdictKey: key, rule: rule };
  }

  /* Open stages per verdict. */
  function openStages(verdictKey) {
    if (verdictKey === 'licence') return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    if (verdictKey === 'validate' || verdictKey === 'service') return [1, 2, 3];
    return [1];
  }

  function stageNote(verdictKey) {
    if (verdictKey === 'licence') return 'All fifteen stages are open. Work them in order.';
    if (verdictKey === 'validate') return 'Stages 1 to 3 are open. Stages 4 to 15 are blocked until Stage 3 passes its gate.';
    if (verdictKey === 'service') return 'Stages 1 to 3 are open. Stages 4 to 15 are blocked until the service offer is validated in Stage 3.';
    return 'Only Stage 1 is open. The pipeline stops here.';
  }

  /* Paper text extraction. Title is the first non-empty line.
     Abstract is the text after the word Abstract, cut at the next section heading.
     Authors, year and venue are best-effort guesses from the first page;
     the page shows them for the user to confirm or correct. */
  function parsePaperText(text) {
    var clean = (text || '').replace(/\r/g, '');
    var lines = clean.split('\n').map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 0; });
    var title = lines.length > 0 ? lines[0] : '';
    var abstract = '';
    var m = clean.match(/abstract\s*:?\s*([\s\S]*)/i);
    if (m) {
      abstract = m[1];
      var cut = abstract.search(/\b(introduction|keywords|1\.\s*introduction)\b/i);
      if (cut > 0) abstract = abstract.slice(0, cut);
      abstract = abstract.replace(/\s+/g, ' ').trim().slice(0, 1500);
    }
    var authors = extractAuthors(lines);
    var year = extractYear(clean);
    var venue = extractVenue(lines);
    return { title: title, abstract: abstract, authors: authors, year: year, venue: venue };
  }

  function isAffiliationLine(s) {
    return /university|department|institute|school|hospital|faculty|college|laborator|centre|center|corresponding|email|address|@|\+?\d[\d\s\-()]{6,}\d/.test(s.toLowerCase());
  }

  function looksLikeAuthorLine(s) {
    if (s.length < 3 || s.length > 120) return false;
    if (/abstract|introduction|keywords|references|received|accepted|published|copyright|volume|vol\.|issue|doi\.org|http/.test(s.toLowerCase())) return false;
    if (/\d/.test(s)) return false;
    if (isAffiliationLine(s)) return false;
    var words = s.split(/[\s,]+/).filter(function (w) { return w.length > 0; });
    if (words.length < 1 || words.length > 12) return false;
    var capped = words.filter(function (w) { return /^[A-Z][a-zA-Z'.-]+$/.test(w); }).length;
    return capped >= Math.max(1, Math.ceil(words.length * 0.6));
  }

  function extractAuthors(lines) {
    var out = [];
    for (var i = 1; i < lines.length && i < 12 && out.length < 2; i++) {
      var s = lines[i];
      if (/^abstract\b/i.test(s) || /^keywords\b/i.test(s) || /^introduction\b/i.test(s)) break;
      if (looksLikeAuthorLine(s)) out.push(s);
    }
    return out.join(', ');
  }

  function extractYear(clean) {
    var head = clean.slice(0, 3000);
    var m = head.match(/(published|accepted|received|copyright|©)\D{0,40}(19|20)\d{2}/i);
    if (m) {
      var y = m[0].match(/(19|20)\d{2}/);
      if (y) return y[0];
    }
    var first = head.match(/(19|20)\d{2}/);
    return first ? first[0] : '';
  }

  var VENUE_WORDS = /journal|proceedings|transactions|conference|review|letters|nature|science|plos|frontiers|ieee|acm|springer|elsevier|wiley|taylor|mdpi|\bbmc\b/i;

  function extractVenue(lines) {
    for (var i = 1; i < lines.length && i < 40; i++) {
      var s = lines[i];
      if (/^abstract\b/i.test(s)) break;
      if (i === 0) continue;
      if (VENUE_WORDS.test(s) && s.length <= 120 && !/\d{4}/.test(s.slice(0, 10))) return s;
    }
    return '';
  }

  function pageTextLines(tc) {
    var lines = {};
    tc.items.forEach(function (it) {
      if (!it.str) return;
      var y = Math.round(it.transform[5] / 3) * 3;
      if (!lines[y]) lines[y] = [];
      lines[y].push({ x: it.transform[4], str: it.str });
    });
    var ys = Object.keys(lines).map(Number).sort(function (a, b) { return b - a; });
    return ys.map(function (y) {
      return lines[y].sort(function (a, b) { return a.x - b.x; }).map(function (p) { return p.str; }).join(' ');
    }).join('\n');
  }

  function extractFromPdf(arrayBuffer, lib) {
    return lib.getDocument({ data: arrayBuffer }).promise.then(function (pdf) {
      var pages = Math.min(pdf.numPages, 8);
      var chain = Promise.resolve('');
      for (var i = 1; i <= pages; i++) {
        chain = chain.then((function (pageNo) {
          return function (text) {
            return pdf.getPage(pageNo).then(function (page) {
              return page.getTextContent().then(function (tc) {
                return text + pageTextLines(tc) + '\n';
              });
            });
          };
        })(i));
      }
      return chain.then(function (text) { return parsePaperText(text); });
    });
  }

  /* Browser code below. */

  function $(id) { return document.getElementById(id); }

  function showPasteFallback(reason) {
    var panel = $('paste-fallback');
    if (panel) panel.classList.remove('hidden');
    var note = $('paste-fallback-note');
    if (note && reason) note.textContent = reason;
    var status = $('pdf-status');
    if (status) status.textContent = 'PDF reading is not available. Please paste the title and abstract by hand.';
  }

  function setStepNav(activeStep) {
    for (var i = 1; i <= 4; i++) {
      var el = $('nav-step-' + i);
      if (el) el.classList.toggle('active', i === activeStep);
    }
  }

  function renderQuestions() {
    var holder = $('questions');
    if (!holder) return;
    var html = '';
    var n = 0;
    for (var d = 0; d < QUESTIONS.length; d++) {
      var dim = QUESTIONS[d];
      html += '<div class="q-group"><h3>' + dim.name + '</h3>';
      for (var q = 0; q < dim.questions.length; q++) {
        n++;
        var item = dim.questions[q];
        html += '<div class="q"><label for="q' + (n - 1) + '">' + n + '. ' + item.q + '</label>';
        html += '<select id="q' + (n - 1) + '" data-q="' + (n - 1) + '">';
        html += '<option value="" selected>Choose an answer</option>';
        for (var o = 0; o < item.options.length; o++) {
          html += '<option value="' + item.options[o].p + '">' + item.options[o].t + '</option>';
        }
        html += '</select> <span class="pts" id="pts-' + (n - 1) + '"></span></div>';
      }
      html += '<div class="note-box"><label for="notes-' + dim.id + '">Evidence notes (optional)</label>' +
        '<textarea id="notes-' + dim.id + '" placeholder="What proof do you have for ' + dim.name + '? Names, numbers or facts that support your answers."></textarea></div>';
      html += '</div>';
    }
    holder.innerHTML = html;
    for (var i = 0; i < 24; i++) {
      (function (idx) {
        var sel = $('q' + idx);
        sel.addEventListener('change', function () {
          var pts = $('pts-' + idx);
          if (sel.value === '') { pts.textContent = ''; sel.classList.remove('unanswered'); }
          else { pts.textContent = sel.value + (sel.value === '1' ? ' point' : ' points'); sel.classList.remove('unanswered'); }
        });
      })(i);
    }
  }

  function collectAnswers() {
    var answers = [];
    var missing = [];
    for (var i = 0; i < 24; i++) {
      var sel = $('q' + i);
      if (!sel || sel.value === '') { missing.push(i + 1); answers.push(null); }
      else answers.push(parseInt(sel.value, 10));
    }
    return { answers: answers, missing: missing };
  }

  function collectNotes() {
    var notes = {};
    for (var d = 0; d < QUESTIONS.length; d++) {
      var el = $('notes-' + QUESTIONS[d].id);
      if (el && el.value.trim()) notes[QUESTIONS[d].id] = el.value.trim();
    }
    return notes;
  }

  function collectFollowUps() {
    var out = {};
    for (var d = 0; d < QUESTIONS.length; d++) {
      var el = $('followup-' + QUESTIONS[d].id);
      if (el && el.value.trim()) out[QUESTIONS[d].id] = el.value.trim();
    }
    return out;
  }

  function collectPaper() {
    return {
      title: $('paper-title').value.trim(),
      abstract: $('paper-abstract').value.trim(),
      authors: $('paper-authors').value.trim(),
      year: $('paper-year').value.trim(),
      venue: $('paper-venue').value.trim()
    };
  }

  function setPaper(paper) {
    $('paper-title').value = paper.title || '';
    $('paper-abstract').value = paper.abstract || '';
    $('paper-authors').value = paper.authors || '';
    $('paper-year').value = paper.year || '';
    $('paper-venue').value = paper.venue || '';
  }

  /* Dimensions where any of the 3 questions scored 0 or 1 point. */
  function weakDimensionIndexes(answers) {
    var out = [];
    for (var d = 0; d < 8; d++) {
      for (var q = 0; q < 3; q++) {
        if (answers[d * 3 + q] <= 1) { out.push(d); break; }
      }
    }
    return out;
  }

  function renderFollowUps(answers) {
    var holder = $('followups');
    if (!holder) return;
    var weak = weakDimensionIndexes(answers);
    var html = '';
    if (weak.length === 0) {
      html = '<p>Good news: every answer scored 2 points, so there are no follow-up questions. Press "Generate consultant report" below.</p>';
    } else {
      html = '<p>These questions appear because at least one answer in each listed dimension scored 0 or 1 point. They are optional, but your answers make the report sharper.</p>';
      for (var i = 0; i < weak.length; i++) {
        var dim = QUESTIONS[weak[i]];
        html += '<div class="followup"><label for="followup-' + dim.id + '">' + dim.name + ': ' + FOLLOW_UPS[dim.id] + '</label>' +
          '<textarea id="followup-' + dim.id + '" placeholder="Write your answer here"></textarea></div>';
      }
    }
    holder.innerHTML = html;
  }

  /* Save and compare, client-side only. storage is window.localStorage in the
     browser, or any object with getItem/setItem (injected in tests). */
  function storageGet(storage) {
    if (!storage) return [];
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }

  function storageSet(storage, list) {
    if (!storage) return false;
    try { storage.setItem(STORAGE_KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }

  function saveAssessment(storage, record) {
    var list = storageGet(storage);
    record.id = 'a' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
    list.push(record);
    storageSet(storage, list);
    return record.id;
  }

  function deleteAssessment(storage, id) {
    var list = storageGet(storage).filter(function (r) { return r.id !== id; });
    storageSet(storage, list);
    return list;
  }

  function todayStr() {
    var d = new Date();
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function currentRecord() {
    var collected = collectAnswers();
    if (collected.missing.length > 0) return null;
    return {
      name: '',
      date: todayStr(),
      paper: collectPaper(),
      answers: collected.answers,
      followUps: collectFollowUps(),
      notes: collectNotes(),
      result: computeScores(collected.answers)
    };
  }

  function renderSavedList() {
    var holder = $('saved-list');
    if (!holder) return;
    var list = storageGet(typeof window !== 'undefined' ? window.localStorage : null);
    if (list.length === 0) {
      holder.innerHTML = '<p class="small">No assessments saved yet in this browser.</p>';
      $('compare-area').innerHTML = '';
      return;
    }
    var html = '<ul class="saved-list">';
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      html += '<li><label><input type="checkbox" class="compare-check" data-id="' + r.id + '"> Compare</label> ' +
        '<strong>' + escapeHtml(r.name) + '</strong> <span class="small">' + escapeHtml(r.date) + ' | ' + escapeHtml(r.result.verdict) + ' | ' + r.result.overall.toFixed(1) + ' / 10</span> ' +
        '<button type="button" class="btn-link" data-reopen="' + r.id + '">Reopen</button> ' +
        '<button type="button" class="btn-link" data-delete="' + r.id + '">Delete</button></li>';
    }
    html += '</ul><p class="small">Tick two assessments and press "Compare selected" to see the dimension scores side by side.</p>' +
      '<button type="button" class="btn-secondary" id="compare-btn">Compare selected</button>';
    holder.innerHTML = html;
    var btn = $('compare-btn');
    if (btn) btn.addEventListener('click', renderCompareUI);
    var reopenBtns = holder.querySelectorAll('[data-reopen]');
    for (var j = 0; j < reopenBtns.length; j++) {
      reopenBtns[j].addEventListener('click', function () { reopenAssessment(this.getAttribute('data-reopen')); });
    }
    var deleteBtns = holder.querySelectorAll('[data-delete]');
    for (var k = 0; k < deleteBtns.length; k++) {
      deleteBtns[k].addEventListener('click', function () {
        deleteAssessment(window.localStorage, this.getAttribute('data-delete'));
        renderSavedList();
      });
    }
  }

  function renderCompareUI() {
    var area = $('compare-area');
    if (!area) return;
    var checked = [];
    var boxes = document.querySelectorAll('.compare-check:checked');
    for (var i = 0; i < boxes.length; i++) checked.push(boxes[i].getAttribute('data-id'));
    if (checked.length !== 2) {
      area.innerHTML = '<p class="small">Tick exactly two assessments to compare them.</p>';
      return;
    }
    var list = storageGet(window.localStorage);
    var a = null, b = null;
    for (var j = 0; j < list.length; j++) {
      if (list[j].id === checked[0]) a = list[j];
      if (list[j].id === checked[1]) b = list[j];
    }
    if (!a || !b) { area.innerHTML = '<p class="small">Those assessments could not be found.</p>'; return; }
    area.innerHTML = '<h4>Comparison</h4>' + window.ScipriseConsultant.renderCompare(a, b);
  }

  function reopenAssessment(id) {
    var list = storageGet(window.localStorage);
    var rec = null;
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) rec = list[i]; }
    if (!rec) return;
    setPaper(rec.paper || {});
    for (var q = 0; q < 24; q++) {
      var sel = $('q' + q);
      sel.value = String(rec.answers[q]);
      var pts = $('pts-' + q);
      pts.textContent = rec.answers[q] + (rec.answers[q] === 1 ? ' point' : ' points');
      sel.classList.remove('unanswered');
    }
    for (var d = 0; d < QUESTIONS.length; d++) {
      var noteEl = $('notes-' + QUESTIONS[d].id);
      if (noteEl) noteEl.value = (rec.notes && rec.notes[QUESTIONS[d].id]) || '';
    }
    renderFollowUps(rec.answers);
    var fus = rec.followUps || {};
    for (var f in fus) {
      var el = $('followup-' + f);
      if (el) el.value = fus[f];
    }
    $('step-followups').classList.remove('hidden');
    generateReport();
    $('save-name').value = rec.name;
    window.scrollTo(0, 0);
  }

  function generateReport() {
    var rec = currentRecord();
    if (!rec) return false;
    var result = rec.result;
    var html = window.ScipriseConsultant.buildReport({
      result: result,
      answers: rec.answers,
      questions: QUESTIONS,
      nextActions: NEXT_ACTIONS,
      stages: STAGES,
      openStages: openStages(result.verdictKey),
      stageNote: stageNote(result.verdictKey),
      verdictMeaning: verdictMeaning(result.verdictKey),
      paper: rec.paper,
      followUps: rec.followUps,
      notes: rec.notes,
      dateStr: rec.date
    });
    $('report').innerHTML = html;
    $('step-report').classList.remove('hidden');
    $('save-panel').classList.remove('hidden');
    setStepNav(4);
    return true;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function barClass(score) {
    if (score < 5) return 'low';
    if (score < 7) return 'mid';
    return 'high';
  }

  function verdictMeaning(key) {
    if (key === 'licence') return 'The paper is ready to approach a licensee or buyer. Start at Stage 2.';
    if (key === 'validate') return 'The idea is promising but unproven with buyers. Work Stage 3 before building anything.';
    if (key === 'service') return 'The knowledge is valuable as a service. Validate the service offer in Stage 3.';
    return 'The paper does not contain a commercializable product. Publish and move on.';
  }

  function init() {
    if (typeof pdfjsLib !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
    } else {
      showPasteFallback('The PDF reader could not be loaded in this browser, so please enter the title and abstract in the fields below.');
    }

    renderQuestions();
    renderSavedList();

    var fileInput = $('pdf-file');
    var statusEl = $('pdf-status');
    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (typeof pdfjsLib === 'undefined') {
          showPasteFallback('The PDF reader could not be loaded in this browser, so please enter the title and abstract in the fields below.');
          return;
        }
        statusEl.textContent = 'Reading ' + file.name + '...';
        var readPromise = file.arrayBuffer ? file.arrayBuffer() : new Promise(function (resolve, reject) {
          var reader = new FileReader();
          reader.onload = function () { resolve(reader.result); };
          reader.onerror = function () { reject(reader.error); };
          reader.readAsArrayBuffer(file);
        });
        readPromise.then(function (buf) {
          return extractFromPdf(buf, pdfjsLib);
        }).then(function (paper) {
          setPaper(paper);
          statusEl.textContent = 'Title, authors, year, venue and abstract extracted from ' + file.name + '. Check and correct them below.';
          if (!paper.title && !paper.abstract) {
            showPasteFallback('No text could be read from this PDF, so please paste the title and abstract by hand.');
          }
        }).catch(function () {
          showPasteFallback('This PDF could not be read, so please paste the title and abstract by hand.');
        });
      });
    }

    function loadExample(example, label) {
      setPaper(example);
      for (var i = 0; i < 24; i++) {
        var sel = $('q' + i);
        sel.value = String(example.answers[i]);
        var pts = $('pts-' + i);
        pts.textContent = example.answers[i] + (example.answers[i] === 1 ? ' point' : ' points');
        sel.classList.remove('unanswered');
      }
      statusEl.textContent = label + ' loaded. The answers are pre-filled. Press "Calculate my report" to see the result.';
      setStepNav(2);
      document.getElementById('step-questions').scrollIntoView({ behavior: 'smooth' });
    }

    $('load-example').addEventListener('click', function () {
      loadExample(EXAMPLE, 'Fictional cassava example');
    });

    $('load-example-solar').addEventListener('click', function () {
      loadExample(EXAMPLE_SOLAR, 'Fictional solar cell example');
    });

    $('load-example-crispr').addEventListener('click', function () {
      loadExample(EXAMPLE_CRISPR, 'Real CRISPR example');
    });

    $('load-example-mrna').addEventListener('click', function () {
      loadExample(EXAMPLE_MRNA, 'Real mRNA example');
    });

    $('load-example-pagerank').addEventListener('click', function () {
      loadExample(EXAMPLE_PAGERANK, 'Real PageRank example');
    });

    $('clear-paper').addEventListener('click', function () {
      fileInput.value = '';
      setPaper({ title: '', abstract: '', authors: '', year: '', venue: '' });
      statusEl.textContent = 'No file chosen yet.';
    });

    $('clear-answers').addEventListener('click', function () {
      for (var i = 0; i < 24; i++) {
        var sel = $('q' + i);
        sel.value = '';
        $('pts-' + i).textContent = '';
        sel.classList.remove('unanswered');
      }
      for (var d = 0; d < QUESTIONS.length; d++) {
        var noteEl = $('notes-' + QUESTIONS[d].id);
        if (noteEl) noteEl.value = '';
      }
      $('followups').innerHTML = '';
      $('step-followups').classList.add('hidden');
      $('unanswered-note').classList.add('hidden');
    });

    $('calculate').addEventListener('click', function () {
      var collected = collectAnswers();
      var note = $('unanswered-note');
      if (collected.missing.length > 0) {
        note.textContent = 'Please answer all 24 questions. ' + collected.missing.length + ' still unanswered (questions ' + collected.missing.join(', ') + ').';
        note.classList.remove('hidden');
        for (var m = 0; m < collected.missing.length; m++) {
          $('q' + (collected.missing[m] - 1)).classList.add('unanswered');
        }
        return;
      }
      note.classList.add('hidden');
      renderFollowUps(collected.answers);
      $('step-followups').classList.remove('hidden');
      setStepNav(3);
      document.getElementById('step-followups').scrollIntoView({ behavior: 'smooth' });
    });

    $('generate-report').addEventListener('click', function () {
      if (generateReport()) {
        document.getElementById('step-report').scrollIntoView({ behavior: 'smooth' });
      }
    });

    $('save-assessment').addEventListener('click', function () {
      var rec = currentRecord();
      var msg = $('save-message');
      if (!rec) {
        msg.textContent = 'Answer all 24 questions and generate the report first.';
        return;
      }
      var name = $('save-name').value.trim();
      if (!name) name = rec.paper.title || 'Untitled assessment';
      rec.name = name;
      try {
        saveAssessment(window.localStorage, rec);
        msg.textContent = 'Saved "' + name + '" in this browser.';
        $('save-name').value = '';
        renderSavedList();
      } catch (e) {
        msg.textContent = 'Saving is not available in this browser.';
      }
    });

    $('download-report').addEventListener('click', function () {
      window.print();
    });

    $('start-again').addEventListener('click', function () {
      fileInput.value = '';
      setPaper({ title: '', abstract: '', authors: '', year: '', venue: '' });
      statusEl.textContent = 'No file chosen yet.';
      for (var i = 0; i < 24; i++) {
        var sel = $('q' + i);
        sel.value = '';
        $('pts-' + i).textContent = '';
        sel.classList.remove('unanswered');
      }
      for (var d = 0; d < QUESTIONS.length; d++) {
        var noteEl = $('notes-' + QUESTIONS[d].id);
        if (noteEl) noteEl.value = '';
      }
      $('followups').innerHTML = '';
      $('step-followups').classList.add('hidden');
      $('report').innerHTML = '';
      $('step-report').classList.add('hidden');
      $('save-panel').classList.add('hidden');
      $('compare-area').innerHTML = '';
      setStepNav(1);
      window.scrollTo(0, 0);
    });
  }

  /* Node export for testing. Browser init is guarded. */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      QUESTIONS: QUESTIONS,
      NEXT_ACTIONS: NEXT_ACTIONS,
      FOLLOW_UPS: FOLLOW_UPS,
      STAGES: STAGES,
      EXAMPLE: EXAMPLE,
      EXAMPLE_SOLAR: EXAMPLE_SOLAR,
      EXAMPLE_CRISPR: EXAMPLE_CRISPR,
      EXAMPLE_MRNA: EXAMPLE_MRNA,
      EXAMPLE_PAGERANK: EXAMPLE_PAGERANK,
      STORAGE_KEY: STORAGE_KEY,
      dimensionScore: dimensionScore,
      computeScores: computeScores,
      openStages: openStages,
      stageNote: stageNote,
      verdictMeaning: verdictMeaning,
      parsePaperText: parsePaperText,
      extractAuthors: extractAuthors,
      extractYear: extractYear,
      extractVenue: extractVenue,
      extractFromPdf: extractFromPdf,
      weakDimensionIndexes: weakDimensionIndexes,
      storageGet: storageGet,
      storageSet: storageSet,
      saveAssessment: saveAssessment,
      deleteAssessment: deleteAssessment,
      PDFJS_URL: PDFJS_URL,
      PDFJS_WORKER_URL: PDFJS_WORKER_URL
    };
  }

  if (typeof document !== 'undefined') {
    init();
  }
})();
