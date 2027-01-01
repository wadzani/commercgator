/* Commergator consultant report, version 2.
   All processing is client-side. Nothing is uploaded to a server.
   This file adds the consultant layer on top of the version 1 scores.
   It does not change the 24 questions, the scoring rules or the verdict rules.
   Every judgement cites a real book and lesson from the Commergator
   lessons compendium.
*/
(function () {
  'use strict';

  /* Per-dimension guidance. Book and lesson are quoted from the compendium. */
  var DIMENSION_GUIDANCE = {
    problem: {
      book: 'Biodesign: The Process of Innovating Medical Technologies',
      lesson: 'Start from an observed need in practice, not from a technology looking for a use.',
      weak: 'The answers show the problem is assumed rather than observed. No sufferer is named, and the pain has not been measured.',
      mid: 'The answers show the problem is understood in outline, but the sufferers are not yet named and the pain is not yet measured.',
      strong: 'The answers show the problem is observed, named and measured. The sufferer and the cost of coping are clear.',
      nextStep: 'Name five people who suffer the problem and book interviews with them this week.',
      experiment: {
        text: 'Interview five sufferers this week, using Mom Test rules: ask about past behaviour, never about your idea.',
        pass: 'Pass if three describe the same pain without prompting.',
        timeframe: '7 days'
      }
    },
    solution: {
      book: 'Value Proposition Design',
      lesson: 'Fit the offer to the customer\'s jobs, pains and gains.',
      weak: 'The answers show the improvement is not yet specific, and no alternative has been named, so buyers cannot see what is better.',
      mid: 'The answers show an improvement exists, but it is not yet written in one sentence and the alternative is not yet named.',
      strong: 'The answers show a specific improvement that beats a named alternative, and the advantage is proven by a test.',
      nextStep: 'Write the improvement in one sentence and name the alternative it beats.',
      experiment: {
        text: 'Show the one-sentence improvement to three buyers and ask them to repeat back what is better and for whom.',
        pass: 'Pass if at least two can repeat it back correctly.',
        timeframe: '7 days'
      }
    },
    evidence: {
      book: 'The Lean Startup',
      lesson: 'Validated learning is the unit of progress, not output.',
      weak: 'The answers show no buyer has acted yet. The case rests on the paper, not on behaviour, so it is unproven.',
      mid: 'The answers show some buyer contact, but no buyer has paid, piloted or pre-ordered, so the evidence is still opinion.',
      strong: 'The answers show a buyer has acted: paid, piloted, pre-ordered or changed behaviour. That is the evidence that counts.',
      nextStep: 'Get one buyer to pay, pilot or pre-order, or run a test with a real user.',
      experiment: {
        text: 'Run one test with a real user in the next 14 days, with a named result to measure.',
        pass: 'Pass if the user takes a concrete next step, such as paying, piloting or booking a follow-up.',
        timeframe: '14 days'
      }
    },
    readiness: {
      book: 'Academic Entrepreneurship',
      lesson: 'Spin-outs succeed or fail largely on the inventor\'s commitment and the completeness of the team.',
      weak: 'The answers show nobody is yet lined up to do the work, and nothing exists beyond the paper.',
      mid: 'The answers show a start on the team or the prototype, but time and ownership are not yet settled.',
      strong: 'The answers show a named team with time available and something beyond the paper that a buyer can test.',
      nextStep: 'Name the team, the time each person can give, and what exists beyond the paper.',
      experiment: {
        text: 'Name the smallest prototype that could be tested and the one person who would build it, then ask them.',
        pass: 'Pass if a named person agrees to build it within 30 days.',
        timeframe: '14 days'
      }
    },
    market: {
      book: 'Disciplined Entrepreneurship',
      lesson: 'Pick one beachhead market first, a segment where buyers know each other.',
      weak: 'The answers show the market is "everyone", which means nobody. No beachhead is named and no price has been tested.',
      mid: 'The answers show a segment in mind, but its size is unknown and no price has been tested with a real buyer.',
      strong: 'The answers show a named beachhead with a size, a price tested with real buyers, and a way to reach the first ten.',
      nextStep: 'Name one beachhead segment, its size, and how to reach the first ten buyers.',
      experiment: {
        text: 'Name ten buyers in the beachhead and contact five of them.',
        pass: 'Pass if three reply and one agrees to a conversation.',
        timeframe: '14 days'
      }
    },
    competition: {
      book: 'Competitive Strategy',
      lesson: 'Five Forces decide industry profitability: buyers, suppliers, substitutes, entrants, rivalry.',
      weak: 'The answers show no named alternative and no durable edge, so a rival could copy this and outspend you.',
      mid: 'The answers show the alternative is roughly known, but the edge is weak or untested.',
      strong: 'The answers show a named alternative with known weaknesses and a durable edge that a rival cannot copy cheaply.',
      nextStep: 'Name the alternative buyers use today and the durable edge that protects this.',
      experiment: {
        text: 'Write down the alternative and its three weaknesses, then ask two buyers what they would pay to switch.',
        pass: 'Pass if both name a weakness your paper answers.',
        timeframe: '14 days'
      }
    },
    ip: {
      book: 'Edison in the Boardroom',
      lesson: 'Treat intellectual property as a business asset, not a legal cost.',
      weak: 'The answers show ownership is unconfirmed, nothing has been disclosed, and freedom to operate has not been checked. This blocks everything else.',
      mid: 'The answers show some IP work done, but ownership or freedom to operate is still unconfirmed.',
      strong: 'The answers show ownership is established, disclosure is done, and freedom to operate has been checked.',
      nextStep: 'Confirm who owns the IP, disclose it to the technology transfer office, and check freedom to operate.',
      experiment: {
        text: 'Ask the technology transfer office in writing who owns the IP and whether disclosure is needed.',
        pass: 'Pass if you have a written answer within 14 days.',
        timeframe: '14 days'
      }
    },
    path: {
      book: 'Business Model Generation',
      lesson: 'Map the model in nine blocks: customers, value, channels, relationships, revenue, resources, activities, partners, costs.',
      weak: 'The answers show no route chosen, no decision makers named and no first steps planned, so every decision will drift.',
      mid: 'The answers show a route in mind, but the decision makers and the first steps are not yet set.',
      strong: 'The answers show a chosen route with a reason, named decision makers, and first steps with owners and dates.',
      nextStep: 'Choose the route, name the decision makers, and set the first three steps with owners and dates.',
      experiment: {
        text: 'Fill in the nine-block canvas for the chosen route.',
        pass: 'Pass if every block has a named entry and the revenue block names a price a buyer has accepted.',
        timeframe: '21 days'
      }
    }
  };

  /* Risk rules, in priority order. Each fires when its condition holds. */
  var RISK_RULES = [
    {
      id: 'ip', name: 'Ownership unconfirmed',
      test: function (a) { return a[18] <= 1; },
      consequence: 'You may pitch or publish something you do not own, and a licensee will walk away at diligence.',
      reduce: 'Ask the technology transfer office in writing who owns the IP. Do not pitch until you have the answer.'
    },
    {
      id: 'evidence', name: 'No buyer contact',
      test: function (a) { return a[6] === 0; },
      consequence: 'You are building on opinions, not behaviour. The first real test may show nobody will pay.',
      reduce: 'Book five buyer conversations this week. Ask about past behaviour, not opinions.'
    },
    {
      id: 'market', name: 'No beachhead',
      test: function (a) { return a[12] === 0; },
      consequence: 'Marketing to everyone reaches nobody, and the launch will stall.',
      reduce: 'Pick one beachhead segment and name ten buyers in it.'
    },
    {
      id: 'competition', name: 'No durable edge',
      test: function (a) { return a[16] === 0; },
      consequence: 'A rival can copy the idea and outspend you.',
      reduce: 'Name the edge that protects this: patent, data, network or know-how, and test whether it holds.'
    },
    {
      id: 'path', name: 'No route chosen',
      test: function (a) { return a[21] === 0; },
      consequence: 'Every decision drifts and nothing gets done.',
      reduce: 'Choose licence, spin-out or service and write down why.'
    },
    {
      id: 'problem', name: 'Pain assumed, not observed',
      test: function (a) { return a[2] === 0; },
      consequence: 'The problem may not exist as stated. The product would solve a paper problem.',
      reduce: 'Observe or measure the pain with real sufferers.'
    },
    {
      id: 'solution', name: 'Advantage unproven',
      test: function (a) { return a[8] === 0; },
      consequence: 'Claims without a test do not survive a buyer or investor question.',
      reduce: 'Run one test that measures the improvement against the alternative.'
    },
    {
      id: 'readiness', name: 'Nothing beyond the paper',
      test: function (a) { return a[14] === 0; },
      consequence: 'A licensee has nothing to evaluate, so the idea stays academic.',
      reduce: 'Build the smallest testable version and put it in front of one user.'
    }
  ];

  /* The three questions a funder or investor would ask next.
     From Secrets of Sand Hill Road: VCs decide on team, market, traction
     and defensibility. From Venture Deals: a term sheet is economics
     versus control. */
  var FUNDER_QUESTIONS = [
    'Who is the team, and what have they built or sold before? (Team, from Secrets of Sand Hill Road.)',
    'How big is the beachhead, and how do you reach the first ten buyers? (Market, from Secrets of Sand Hill Road.)',
    'What traction exists, who has paid, piloted or pre-ordered, and what protects this from a rival? (Traction and defensibility, from Secrets of Sand Hill Road.)'
  ];

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function barClass(score) {
    if (score < 5) return 'low';
    if (score < 7) return 'mid';
    return 'high';
  }

  function bandText(dimId, score) {
    var g = DIMENSION_GUIDANCE[dimId];
    if (score >= 7) return g.strong;
    if (score >= 5) return g.mid;
    return g.weak;
  }

  /* Dimensions where any of the 3 questions scored 0 or 1 point. */
  function weakDimensions(answers) {
    var out = [];
    for (var d = 0; d < 8; d++) {
      var weak = false;
      for (var q = 0; q < 3; q++) {
        if (answers[d * 3 + q] <= 1) weak = true;
      }
      if (weak) out.push(d);
    }
    return out;
  }

  function sortedDimensions(result, ascending) {
    var dims = result.dimensions.slice();
    dims.sort(function (a, b) { return ascending ? a.score - b.score : b.score - a.score; });
    return dims;
  }

  function executiveSummary(result) {
    var strongest = sortedDimensions(result, false).slice(0, 2);
    var weakest = sortedDimensions(result, true)[0];
    var g = DIMENSION_GUIDANCE[weakest.id];
    return {
      verdictSentence: 'Verdict: ' + result.verdict + '. Overall score ' + result.overall.toFixed(1) + ' out of 10.',
      strongest: strongest,
      blocker: weakest,
      nextStep: g.nextStep
    };
  }

  function buildExperiments(result) {
    var out = [];
    for (var d = 0; d < result.dimensions.length; d++) {
      var dim = result.dimensions[d];
      if (dim.score < 5) {
        var g = DIMENSION_GUIDANCE[dim.id];
        out.push({
          dimension: dim.name, score: dim.score,
          text: g.experiment.text, pass: g.experiment.pass, timeframe: g.experiment.timeframe
        });
      }
    }
    return out;
  }

  function buildRisks(answers) {
    var out = [];
    for (var i = 0; i < RISK_RULES.length && out.length < 3; i++) {
      var rule = RISK_RULES[i];
      if (rule.test(answers)) {
        out.push({ name: rule.name, consequence: rule.consequence, reduce: rule.reduce });
      }
    }
    if (out.length === 0) {
      out.push({
        name: 'Delay',
        consequence: 'A good result that is not acted on loses its value. Buyers move on and the paper ages.',
        reduce: 'Set the first three steps with owners and dates this week and start them.'
      });
    }
    return out;
  }

  function recommendRoute(result) {
    var key = result.verdictKey;
    var evidence = null, ip = null;
    for (var i = 0; i < result.dimensions.length; i++) {
      if (result.dimensions[i].id === 'evidence') evidence = result.dimensions[i].score;
      if (result.dimensions[i].id === 'ip') ip = result.dimensions[i].score;
    }
    if (key === 'licence') {
      return {
        route: 'Licence',
        why: 'Evidence and Intellectual Property are both strong enough for a licensee to evaluate. Approach a licensee or buyer at Stage 2, with the IP position documented first.'
      };
    }
    if (key === 'service') {
      return {
        route: 'Service',
        why: 'Solution and Readiness support an expertise offer, while a product needs a durable edge and a proven buyer, which are missing. Validate the service offer in Stage 3.'
      };
    }
    if (key === 'no') {
      return {
        route: 'No route',
        why: 'The scores do not support any route. Publish and move on. A fast, honest no saves months and the cost of a patent that would never pay.'
      };
    }
    var lean = ip >= 6 ? 'Licence is the likely route once Stage 3 passes, because Intellectual Property is already strong.' : 'The route is not decided yet. Hold the choice until Stage 3 evidence exists, then choose on the evidence.';
    return {
      route: 'Not decided yet',
      why: 'Validation comes before the route. ' + lean
    };
  }

  /* 30-day plan, week by week, built from the gaps. */
  function buildPlan(result) {
    var gaps = result.dimensions.filter(function (dim) { return dim.score < 5; });
    var gapIds = gaps.map(function (dim) { return dim.id; });
    function has(id) { return gapIds.indexOf(id) !== -1; }
    var week1 = [];
    if (has('problem')) week1.push('Interview five sufferers, using Mom Test rules.');
    if (has('evidence')) week1.push('Run one test with a real user and record the result.');
    if (has('market')) week1.push('Name ten buyers in the beachhead and contact five.');
    if (week1.length === 0) week1.push('Confirm the strongest findings with one buyer conversation.');
    week1.push('Record every answer and piece of evidence in the evidence notes.');
    var week2 = [];
    if (has('ip')) week2.push('Ask the technology transfer office in writing who owns the IP.');
    if (has('path')) week2.push('Choose the route: licence, spin-out or service, and write down why.');
    if (has('competition')) week2.push('Write down the alternative and its three weaknesses.');
    if (week2.length === 0) week2.push('Confirm the IP position in writing and name the decision makers.');
    week2.push('Review the week 1 results against the pass criteria.');
    var week3 = [];
    if (has('solution')) week3.push('Show the one-sentence improvement to three buyers.');
    if (has('market')) week3.push('Test willingness to pay with the buyers who replied.');
    if (has('readiness')) week3.push('Name the smallest prototype and the person who will build it.');
    if (week3.length === 0) week3.push('Test the price with three buyers and record what they will pay.');
    week3.push('Fill in the nine-block business model canvas for the chosen route.');
    var week4 = [];
    week4.push('Review all experiments against their pass criteria.');
    week4.push('Decide: licence, validate more, service, or stop.');
    week4.push('Write the decision down with the evidence behind it.');
    var firstSteps = [
      { step: week1[0], owner: 'Me', date: '' },
      { step: week1.length > 1 ? week1[1] : week2[0], owner: 'Me', date: '' },
      { step: week2[0], owner: 'Me', date: '' }
    ];
    return {
      weeks: [
        { n: 1, title: 'Prove the problem and the evidence', tasks: week1 },
        { n: 2, title: 'Settle ownership and the route', tasks: week2 },
        { n: 3, title: 'Test the offer and the price', tasks: week3 },
        { n: 4, title: 'Decide', tasks: week4 }
      ],
      firstSteps: firstSteps
    };
  }

  /* Full consultant report HTML. data carries everything app.js computed. */
  function buildReport(data) {
    var result = data.result;
    var answers = data.answers;
    var questions = data.questions;
    var nextActions = data.nextActions;
    var stages = data.stages;
    var paper = data.paper || {};
    var followUps = data.followUps || {};
    var notes = data.notes || {};
    var summary = executiveSummary(result);
    var experiments = buildExperiments(result);
    var risks = buildRisks(answers);
    var route = recommendRoute(result);
    var plan = buildPlan(result);
    var open = data.openStages;
    var dateStr = data.dateStr || '';

    var html = '';
    if (paper.title) html += '<h3>' + escapeHtml(paper.title) + '</h3>';
    var meta = [];
    if (paper.authors) meta.push(escapeHtml(paper.authors));
    if (paper.year) meta.push(escapeHtml(paper.year));
    if (paper.venue) meta.push(escapeHtml(paper.venue));
    if (meta.length > 0) html += '<p class="small">' + meta.join(' | ') + '</p>';
    if (paper.abstract) {
      var short = paper.abstract.length > 600 ? paper.abstract.slice(0, 600) + '...' : paper.abstract;
      html += '<p class="small">' + escapeHtml(short) + '</p>';
    }
    if (dateStr) html += '<p class="small">Assessment date: ' + escapeHtml(dateStr) + '</p>';

    html += '<p class="score-line">Overall score: ' + result.overall.toFixed(1) + ' out of 10</p>';
    html += '<div class="verdict-box verdict-' + result.verdictKey + '"><h3>Verdict: ' + result.verdict + '</h3>';
    html += '<p>' + escapeHtml(data.verdictMeaning) + '</p>';
    html += '<p>Rule applied: ' + escapeHtml(result.rule) + '</p></div>';

    /* Executive summary. */
    html += '<h3>Executive summary</h3>';
    html += '<div class="exec-summary"><p>' + escapeHtml(summary.verdictSentence) + '</p>';
    html += '<p>Strongest dimensions: ' + summary.strongest.map(function (d) { return escapeHtml(d.name) + ' (' + d.score + ' / 10)'; }).join(', ') + '.</p>';
    html += '<p>Biggest blocker: ' + escapeHtml(summary.blocker.name) + ' (' + summary.blocker.score + ' / 10). ' + escapeHtml(bandText(summary.blocker.id, summary.blocker.score)) + '</p>';
    html += '<p>Single most important next step: ' + escapeHtml(summary.nextStep) + '</p></div>';

    /* Scores per dimension. */
    html += '<h3>Scores per dimension</h3>';
    for (var d = 0; d < result.dimensions.length; d++) {
      var dim = result.dimensions[d];
      html += '<div class="bar-row"><span class="dim-name">' + escapeHtml(dim.name) + '</span>' +
        '<span class="bar"><span class="fill ' + barClass(dim.score) + '" style="display:block;width:' + (dim.score * 10) + '%"></span></span>' +
        '<span class="dim-score">' + dim.score + ' / 10</span></div>';
    }

    /* Per-dimension analysis. */
    html += '<h3>Analysis per dimension</h3>';
    for (var a = 0; a < result.dimensions.length; a++) {
      var dm = result.dimensions[a];
      var g = DIMENSION_GUIDANCE[dm.id];
      html += '<div class="analysis"><h4>' + escapeHtml(dm.name) + ': ' + dm.score + ' / 10 (' + dm.points + ' points out of 6)</h4>';
      html += '<p>' + escapeHtml(bandText(dm.id, dm.score)) + '</p>';
      html += '<p class="cite">From ' + escapeHtml(g.book) + ': ' + escapeHtml(g.lesson) + '</p>';
      html += '<p><strong>Next step:</strong> ' + escapeHtml(g.nextStep) + '</p>';
      if (notes[dm.id]) html += '<p><strong>Your evidence notes:</strong> ' + escapeHtml(notes[dm.id]) + '</p>';
      if (followUps[dm.id]) html += '<p><strong>Your follow-up answer:</strong> ' + escapeHtml(followUps[dm.id]) + '</p>';
      html += '</div>';
    }

    /* Gaps to close (kept from version 1). */
    var gaps = result.dimensions.filter(function (dim) { return dim.score < 5; });
    html += '<h3>Gaps to close</h3>';
    if (gaps.length === 0) {
      html += '<p>No dimension scored below 5. The next step is the pipeline below.</p>';
    } else {
      html += '<ul class="gap-list">';
      for (var gg = 0; gg < gaps.length; gg++) {
        html += '<li><span class="gap-dim">' + escapeHtml(gaps[gg].name) + ' (' + gaps[gg].score + ' / 10):</span> ' + escapeHtml(nextActions[gaps[gg].id]) + '</li>';
      }
      html += '</ul>';
    }

    /* Next experiments. */
    html += '<h3>Next experiments</h3>';
    if (experiments.length === 0) {
      html += '<p>No dimension scored below 5, so no experiments are required. The next step is the pipeline below.</p>';
    } else {
      html += '<p>One experiment per weak dimension, each with a pass criterion and a time frame. An experiment that fails is useful: it tells you what to change.</p>';
      html += '<table class="detail"><tr><th>Dimension</th><th>Experiment</th><th>Pass if</th><th>Time frame</th></tr>';
      for (var e = 0; e < experiments.length; e++) {
        var ex = experiments[e];
        html += '<tr><td>' + escapeHtml(ex.dimension) + ' (' + ex.score + ' / 10)</td><td>' + escapeHtml(ex.text) + '</td><td>' + escapeHtml(ex.pass) + '</td><td>' + escapeHtml(ex.timeframe) + '</td></tr>';
      }
      html += '</table>';
    }

    /* 30-day action plan. */
    html += '<h3>30-day action plan</h3>';
    html += '<p>Week by week. Edit the first three steps below before printing: step, owner and date.</p>';
    for (var w = 0; w < plan.weeks.length; w++) {
      var wk = plan.weeks[w];
      html += '<h4>Week ' + wk.n + ': ' + escapeHtml(wk.title) + '</h4><ul class="gap-list">';
      for (var t = 0; t < wk.tasks.length; t++) {
        html += '<li>' + escapeHtml(wk.tasks[t]) + '</li>';
      }
      html += '</ul>';
    }
    html += '<h4>First three steps (editable)</h4>';
    html += '<table class="detail plan-edit"><tr><th>Step</th><th>Owner</th><th>Date</th></tr>';
    for (var fs = 0; fs < 3; fs++) {
      var st = plan.firstSteps[fs];
      html += '<tr><td><input type="text" class="plan-input" value="' + escapeHtml(st.step) + '" aria-label="Step ' + (fs + 1) + '"></td>' +
        '<td><input type="text" class="plan-input" value="' + escapeHtml(st.owner) + '" aria-label="Owner ' + (fs + 1) + '"></td>' +
        '<td><input type="text" class="plan-input" value="' + escapeHtml(st.date) + '" aria-label="Date ' + (fs + 1) + '" placeholder="Date"></td></tr>';
    }
    html += '</table>';

    /* Risk register. */
    html += '<h3>Risk register</h3>';
    html += '<table class="detail"><tr><th>Risk</th><th>What happens if it is ignored</th><th>How to reduce it</th></tr>';
    for (var r = 0; r < risks.length; r++) {
      html += '<tr><td><strong>' + escapeHtml(risks[r].name) + '</strong></td><td>' + escapeHtml(risks[r].consequence) + '</td><td>' + escapeHtml(risks[r].reduce) + '</td></tr>';
    }
    html += '</table>';

    /* Route and funding recommendation. */
    html += '<h3>Route and funding recommendation</h3>';
    html += '<p><strong>Recommended route: ' + escapeHtml(route.route) + '.</strong> ' + escapeHtml(route.why) + '</p>';
    html += '<p>The three questions a funder or investor would ask next:</p><ol class="gap-list">';
    for (var fq = 0; fq < FUNDER_QUESTIONS.length; fq++) {
      html += '<li>' + escapeHtml(FUNDER_QUESTIONS[fq]) + '</li>';
    }
    html += '</ol>';

    /* Six-stage pipeline (kept from version 1). */
    html += '<h3>The six-stage pipeline</h3>';
    html += '<p>' + escapeHtml(data.stageNote) + '</p>';
    html += '<ol class="stage-list">';
    for (var s = 0; s < stages.length; s++) {
      var stage = stages[s];
      var isOpen = open.indexOf(stage.n) !== -1;
      html += '<li class="' + (isOpen ? '' : 'blocked') + '"><h4>Stage ' + stage.n + ': ' + escapeHtml(stage.name) + '</h4>' +
        '<p>' + escapeHtml(stage.tasks) + '</p>' +
        '<p>Gate: ' + escapeHtml(stage.gate) + '</p>' +
        '<p class="status ' + (isOpen ? 'open' : 'blocked') + '">' + (isOpen ? 'OPEN' : 'BLOCKED') + '</p></li>';
    }
    html += '</ol>';

    /* One-page printable summary. */
    var top3 = sortedDimensions(result, false).slice(0, 3);
    var bottom3 = sortedDimensions(result, true).slice(0, 3);
    html += '<div class="summary-box"><h3>One-page summary</h3>';
    if (paper.title) html += '<p><strong>' + escapeHtml(paper.title) + '</strong></p>';
    html += '<p>Verdict: <strong>' + escapeHtml(result.verdict) + '</strong>. Overall score: <strong>' + result.overall.toFixed(1) + ' / 10</strong>.</p>';
    html += '<p>Strongest: ' + top3.map(function (d) { return escapeHtml(d.name) + ' ' + d.score; }).join(', ') + '.</p>';
    html += '<p>Weakest: ' + bottom3.map(function (d) { return escapeHtml(d.name) + ' ' + d.score; }).join(', ') + '.</p>';
    html += '<p>Biggest blocker: ' + escapeHtml(summary.blocker.name) + '.</p>';
    html += '<p>Next step: ' + escapeHtml(summary.nextStep) + '</p>';
    html += '<p>Route: ' + escapeHtml(route.route) + '.</p>';
    if (dateStr) html += '<p>Date: ' + escapeHtml(dateStr) + '.</p>';
    html += '</div>';

    /* Scoring transparency (kept from version 1). */
    html += '<h3>How the score was worked out</h3>';
    html += '<p class="small">Each dimension has 3 questions and a maximum of 6 points. Dimension score = round(points / 6 x 10). Overall score = mean of the eight dimension scores, to one decimal place.</p>';
    html += '<table class="detail"><tr><th>Question</th><th>Your answer</th><th>Points</th></tr>';
    var n = 0;
    for (var dd = 0; dd < questions.length; dd++) {
      for (var qq = 0; qq < questions[dd].questions.length; qq++) {
        n++;
        var item = questions[dd].questions[qq];
        var pts = answers[n - 1];
        var optText = '';
        if (pts !== null && pts !== undefined) {
          for (var o = 0; o < item.options.length; o++) {
            if (item.options[o].p === pts) optText = item.options[o].t;
          }
        }
        html += '<tr><td>' + n + '. ' + escapeHtml(item.q) + '</td><td>' + escapeHtml(optText) + '</td><td class="pts-cell">' + (pts === null || pts === undefined ? '0' : pts) + ' / 2</td></tr>';
      }
    }
    html += '</table>';
    html += '<table class="detail"><tr><th>Dimension</th><th>Points out of 6</th><th>Score out of 10</th></tr>';
    for (var d2 = 0; d2 < result.dimensions.length; d2++) {
      var dm2 = result.dimensions[d2];
      html += '<tr><td>' + escapeHtml(dm2.name) + '</td><td class="pts-cell">' + dm2.points + ' / 6</td><td class="pts-cell">' + dm2.score + ' / 10</td></tr>';
    }
    html += '</table>';
    html += '<p>Verdict rule applied: ' + escapeHtml(result.rule) + '</p>';

    return html;
  }

  /* Compare two saved assessments side by side. Returns table HTML. */
  function renderCompare(a, b) {
    function dimScore(rec, id) {
      for (var i = 0; i < rec.result.dimensions.length; i++) {
        if (rec.result.dimensions[i].id === id) return rec.result.dimensions[i].score;
      }
      return null;
    }
    var ids = ['problem', 'solution', 'evidence', 'readiness', 'market', 'competition', 'ip', 'path'];
    var names = { problem: 'Problem', solution: 'Solution', evidence: 'Evidence', readiness: 'Readiness', market: 'Market', competition: 'Competition', ip: 'Intellectual Property', path: 'Path to Market' };
    var html = '<table class="detail compare-table"><tr><th>Dimension</th><th>' + escapeHtml(a.name) + '</th><th>' + escapeHtml(b.name) + '</th><th>Change</th></tr>';
    for (var i = 0; i < ids.length; i++) {
      var sa = dimScore(a, ids[i]);
      var sb = dimScore(b, ids[i]);
      var change = sb - sa;
      var changeText = change > 0 ? '+' + change : String(change);
      html += '<tr><td>' + names[ids[i]] + '</td><td class="pts-cell">' + sa + ' / 10</td><td class="pts-cell">' + sb + ' / 10</td><td class="pts-cell">' + changeText + '</td></tr>';
    }
    var oc = Math.round((b.result.overall - a.result.overall) * 10) / 10;
    html += '<tr><td><strong>Overall</strong></td><td class="pts-cell"><strong>' + a.result.overall.toFixed(1) + '</strong></td><td class="pts-cell"><strong>' + b.result.overall.toFixed(1) + '</strong></td><td class="pts-cell"><strong>' + (oc > 0 ? '+' + oc.toFixed(1) : oc.toFixed(1)) + '</strong></td></tr>';
    html += '<tr><td><strong>Verdict</strong></td><td>' + escapeHtml(a.result.verdict) + '</td><td>' + escapeHtml(b.result.verdict) + '</td><td></td></tr>';
    html += '</table>';
    return html;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      DIMENSION_GUIDANCE: DIMENSION_GUIDANCE,
      RISK_RULES: RISK_RULES,
      FUNDER_QUESTIONS: FUNDER_QUESTIONS,
      weakDimensions: weakDimensions,
      executiveSummary: executiveSummary,
      buildExperiments: buildExperiments,
      buildRisks: buildRisks,
      recommendRoute: recommendRoute,
      buildPlan: buildPlan,
      buildReport: buildReport,
      renderCompare: renderCompare,
      escapeHtml: escapeHtml
    };
  }

  if (typeof window !== 'undefined') {
    window.CommergatorConsultant = {
      DIMENSION_GUIDANCE: DIMENSION_GUIDANCE,
      RISK_RULES: RISK_RULES,
      FUNDER_QUESTIONS: FUNDER_QUESTIONS,
      weakDimensions: weakDimensions,
      executiveSummary: executiveSummary,
      buildExperiments: buildExperiments,
      buildRisks: buildRisks,
      recommendRoute: recommendRoute,
      buildPlan: buildPlan,
      buildReport: buildReport,
      renderCompare: renderCompare
    };
  }
})();
