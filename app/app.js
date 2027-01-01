/* Commergator assessment tool, version 1.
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

  /* The six pipeline stages. */
  var STAGES = [
    { n: 1, name: 'Assess',
      tasks: 'Complete the eight-dimension assessment. Record the verdict and the gaps.',
      gate: 'Verdict issued. A Not commercializable verdict stops the pipeline here.' },
    { n: 2, name: 'Protect',
      tasks: 'Confirm who owns the IP. Disclose it to the technology transfer office. Choose the protection route. File where justified.',
      gate: 'IP position documented before any pitch or publication.' },
    { n: 3, name: 'Validate with real buyers',
      tasks: 'Interview buyers. Test willingness to pay. Seek pre-orders or pilot commitments.',
      gate: 'Named buyers show behavioural evidence, not opinions.' },
    { n: 4, name: 'Prove it with a prototype or pilot',
      tasks: 'Build the prototype or run the pilot with a real user. Measure against a stated result.',
      gate: 'The pilot meets its stated pass threshold.' },
    { n: 5, name: 'Business model and funding',
      tasks: 'Choose the model. Set pricing. Map costs. Select the funding route.',
      gate: 'The model covers its costs at a price buyers accept.' },
    { n: 6, name: 'Launch',
      tasks: 'Win the first paying customers. Deliver. Gather feedback. Decide to grow or stop.',
      gate: 'Paying customers and a repeatable way to reach more.' }
  ];

  /* Fictional example paper, clearly labelled fictional. */
  var EXAMPLE = {
    title: 'Low-Cost Solar Drying of Cassava Chips for Smallholder Farmers in West Africa (fictional example)',
    abstract: 'Fictional example. This study tests a low-cost solar dryer built from local materials for drying cassava chips. In field tests with farming households, drying time fell from three days in the open sun to one day, and mould losses fell by half. The study asks whether the dryer can become a product for smallholder farmers.',
    answers: [2, 2, 1, 2, 1, 1, 1, 1, 0, 2, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1]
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
    if (verdictKey === 'licence') return [1, 2, 3, 4, 5, 6];
    if (verdictKey === 'validate' || verdictKey === 'service') return [1, 2, 3];
    return [1];
  }

  function stageNote(verdictKey) {
    if (verdictKey === 'licence') return 'All six stages are open. Work them in order.';
    if (verdictKey === 'validate') return 'Stages 1 to 3 are open. Stages 4 to 6 are blocked until Stage 3 passes its gate.';
    if (verdictKey === 'service') return 'Stages 1 to 3 are open. Stages 4 to 6 are blocked until the service offer is validated in Stage 3.';
    return 'Only Stage 1 is open. The pipeline stops here.';
  }

  /* Paper text extraction. Title is the first non-empty line.
     Abstract is the text after the word Abstract, cut at the next section heading. */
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
    return { title: title, abstract: abstract };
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
    for (var i = 1; i <= 3; i++) {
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

  function renderReport(result, title, abstract) {
    var open = openStages(result.verdictKey);
    var html = '';
    if (title) html += '<h3>' + escapeHtml(title) + '</h3>';
    if (abstract) {
      var short = abstract.length > 600 ? abstract.slice(0, 600) + '...' : abstract;
      html += '<p class="small">' + escapeHtml(short) + '</p>';
    }
    html += '<p class="score-line">Overall score: ' + result.overall.toFixed(1) + ' out of 10</p>';
    html += '<div class="verdict-box verdict-' + result.verdictKey + '"><h3>Verdict: ' + result.verdict + '</h3>';
    html += '<p>' + verdictMeaning(result.verdictKey) + '</p>';
    html += '<p>Rule applied: ' + result.rule + '</p></div>';

    html += '<h3>Scores per dimension</h3>';
    for (var d = 0; d < result.dimensions.length; d++) {
      var dim = result.dimensions[d];
      html += '<div class="bar-row"><span class="dim-name">' + dim.name + '</span>' +
        '<span class="bar"><span class="fill ' + barClass(dim.score) + '" style="display:block;width:' + (dim.score * 10) + '%"></span></span>' +
        '<span class="dim-score">' + dim.score + ' / 10</span></div>';
    }

    var gaps = result.dimensions.filter(function (dim) { return dim.score < 5; });
    html += '<h3>Gaps to close</h3>';
    if (gaps.length === 0) {
      html += '<p>No dimension scored below 5. The next step is the pipeline below.</p>';
    } else {
      html += '<ul class="gap-list">';
      for (var g = 0; g < gaps.length; g++) {
        html += '<li><span class="gap-dim">' + gaps[g].name + ' (' + gaps[g].score + ' / 10):</span> ' + NEXT_ACTIONS[gaps[g].id] + '</li>';
      }
      html += '</ul>';
    }

    html += '<h3>The six-stage pipeline</h3>';
    html += '<p>' + stageNote(result.verdictKey) + '</p>';
    html += '<ol class="stage-list">';
    for (var s = 0; s < STAGES.length; s++) {
      var stage = STAGES[s];
      var isOpen = open.indexOf(stage.n) !== -1;
      html += '<li class="' + (isOpen ? '' : 'blocked') + '"><h4>Stage ' + stage.n + ': ' + stage.name + '</h4>' +
        '<p>' + stage.tasks + '</p>' +
        '<p>Gate: ' + stage.gate + '</p>' +
        '<p class="status ' + (isOpen ? 'open' : 'blocked') + '">' + (isOpen ? 'OPEN' : 'BLOCKED') + '</p></li>';
    }
    html += '</ol>';

    html += '<h3>How the score was worked out</h3>';
    html += '<p class="small">Each dimension has 3 questions and a maximum of 6 points. Dimension score = round(points / 6 x 10). Overall score = mean of the eight dimension scores, to one decimal place.</p>';
    html += '<table class="detail"><tr><th>Question</th><th>Your answer</th><th>Points</th></tr>';
    var n = 0;
    var collected = collectAnswers();
    for (var dd = 0; dd < QUESTIONS.length; dd++) {
      for (var qq = 0; qq < QUESTIONS[dd].questions.length; qq++) {
        n++;
        var item = QUESTIONS[dd].questions[qq];
        var pts = collected.answers[n - 1];
        var optText = '';
        if (pts !== null) {
          for (var o = 0; o < item.options.length; o++) {
            if (item.options[o].p === pts) optText = item.options[o].t;
          }
        }
        html += '<tr><td>' + n + '. ' + item.q + '</td><td>' + escapeHtml(optText) + '</td><td class="pts-cell">' + (pts === null ? '0' : pts) + ' / 2</td></tr>';
      }
    }
    html += '</table>';
    html += '<table class="detail"><tr><th>Dimension</th><th>Points out of 6</th><th>Score out of 10</th></tr>';
    for (var d2 = 0; d2 < result.dimensions.length; d2++) {
      var dm = result.dimensions[d2];
      html += '<tr><td>' + dm.name + '</td><td class="pts-cell">' + dm.points + ' / 6</td><td class="pts-cell">' + dm.score + ' / 10</td></tr>';
    }
    html += '</table>';
    html += '<p>Verdict rule applied: ' + result.rule + '</p>';

    $('report').innerHTML = html;
  }

  function init() {
    if (typeof pdfjsLib !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
    } else {
      showPasteFallback('The PDF reader could not be loaded in this browser, so please enter the title and abstract in the fields below.');
    }

    renderQuestions();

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
          if (paper.title) $('paper-title').value = paper.title;
          if (paper.abstract) $('paper-abstract').value = paper.abstract;
          statusEl.textContent = 'Title and abstract extracted from ' + file.name + '. You can edit them below.';
          if (!paper.title && !paper.abstract) {
            showPasteFallback('No text could be read from this PDF, so please paste the title and abstract by hand.');
          }
        }).catch(function () {
          showPasteFallback('This PDF could not be read, so please paste the title and abstract by hand.');
        });
      });
    }

    $('load-example').addEventListener('click', function () {
      $('paper-title').value = EXAMPLE.title;
      $('paper-abstract').value = EXAMPLE.abstract;
      for (var i = 0; i < 24; i++) {
        var sel = $('q' + i);
        sel.value = String(EXAMPLE.answers[i]);
        var pts = $('pts-' + i);
        pts.textContent = EXAMPLE.answers[i] + (EXAMPLE.answers[i] === 1 ? ' point' : ' points');
        sel.classList.remove('unanswered');
      }
      statusEl.textContent = 'Fictional example loaded. The answers are pre-filled. Press "Calculate my report" to see the result.';
      setStepNav(2);
      document.getElementById('step-questions').scrollIntoView({ behavior: 'smooth' });
    });

    $('clear-paper').addEventListener('click', function () {
      fileInput.value = '';
      $('paper-title').value = '';
      $('paper-abstract').value = '';
      statusEl.textContent = 'No file chosen yet.';
    });

    $('clear-answers').addEventListener('click', function () {
      for (var i = 0; i < 24; i++) {
        var sel = $('q' + i);
        sel.value = '';
        $('pts-' + i).textContent = '';
        sel.classList.remove('unanswered');
      }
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
      var result = computeScores(collected.answers);
      renderReport(result, $('paper-title').value.trim(), $('paper-abstract').value.trim());
      $('step-report').classList.remove('hidden');
      setStepNav(3);
      document.getElementById('step-report').scrollIntoView({ behavior: 'smooth' });
    });

    $('download-report').addEventListener('click', function () {
      window.print();
    });

    $('start-again').addEventListener('click', function () {
      fileInput.value = '';
      $('paper-title').value = '';
      $('paper-abstract').value = '';
      statusEl.textContent = 'No file chosen yet.';
      for (var i = 0; i < 24; i++) {
        var sel = $('q' + i);
        sel.value = '';
        $('pts-' + i).textContent = '';
        sel.classList.remove('unanswered');
      }
      $('report').innerHTML = '';
      $('step-report').classList.add('hidden');
      setStepNav(1);
      window.scrollTo(0, 0);
    });
  }

  /* Node export for testing. Browser init is guarded. */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      QUESTIONS: QUESTIONS,
      NEXT_ACTIONS: NEXT_ACTIONS,
      STAGES: STAGES,
      EXAMPLE: EXAMPLE,
      dimensionScore: dimensionScore,
      computeScores: computeScores,
      openStages: openStages,
      stageNote: stageNote,
      parsePaperText: parsePaperText,
      extractFromPdf: extractFromPdf,
      PDFJS_URL: PDFJS_URL,
      PDFJS_WORKER_URL: PDFJS_WORKER_URL
    };
  }

  if (typeof document !== 'undefined') {
    init();
  }
})();
