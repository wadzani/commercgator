/* Sciprise consultant report, version 2.
   All processing is client-side. Nothing is uploaded to a server.
   This file adds the consultant layer on top of the version 1 scores.
   It does not change the 24 questions, the scoring rules or the verdict rules.
   Every judgement rests on standard business knowledge drawn
   from the Sciprise research base.
   The report is written in plain language: short sentences and everyday
   words, a Words to know box, and exactly three figures, so what a user
   gets matches the sample reports.
*/
(function () {
  'use strict';

  /* Per-dimension guidance, in plain language. The knowledge behind each
     judgement comes from the research base. */
  var DIMENSION_GUIDANCE = {
    problem: {
      lesson: 'Start from an observed need in practice, not from a technology looking for a use.',
      weak: 'The problem is only guessed at. No one who suffers from it is named. The pain has not been measured.',
      mid: 'The problem is known in outline. But the people who suffer from it are not named yet. The pain is not measured yet.',
      strong: 'The problem was seen in real life. It is named. It is measured. We know who suffers from it and what it costs them to cope.',
      nextStep: 'Name five people who suffer the problem. Book talks with them this week.',
      experiment: {
        text: 'Talk to five people who suffer the problem this week. Use Mom Test rules: ask about what they did in the past, never about your idea.',
        pass: 'Pass if three of them describe the same pain without being asked.',
        timeframe: '7 days'
      }
    },
    solution: {
      lesson: 'Fit the offer to the customer\'s jobs, pains and gains.',
      weak: 'The improvement is not clear yet. No other way of doing it is named. So buyers cannot see what is better.',
      mid: 'There is an improvement. But it is not yet written in one sentence. The other way of doing it is not named yet.',
      strong: 'There is one clear improvement. It beats a named other way of doing it. A test has proved the advantage.',
      nextStep: 'Write the improvement in one sentence. Name the other way of doing it that yours beats.',
      experiment: {
        text: 'Show the one-sentence improvement to three buyers. Ask them to say back what is better, and for whom.',
        pass: 'Pass if at least two of them can say it back the right way.',
        timeframe: '7 days'
      }
    },
    evidence: {
      lesson: 'Validated learning is the unit of progress, not output.',
      weak: 'No buyer has done anything yet. The case rests on the paper alone. It is not proved.',
      mid: 'Some buyers have been contacted. But no buyer has paid, tried it, or ordered it in advance. So the proof is still only what people say.',
      strong: 'A buyer has acted. They paid, tried it, ordered it in advance, or changed what they do. That is the proof that counts.',
      nextStep: 'Get one buyer to pay, try it, or order it in advance. Or run a test with a real user.',
      experiment: {
        text: 'Run one test with a real user in the next 14 days. Choose one clear result to measure.',
        pass: 'Pass if the user takes a clear next step. For example, they pay, try it, or book a follow-up talk.',
        timeframe: '14 days'
      }
    },
    readiness: {
      lesson: 'Spin-outs succeed or fail largely on the inventor\'s commitment and the completeness of the team.',
      weak: 'No one is lined up to do the work yet. Nothing exists beyond the paper.',
      mid: 'There is a start on the team or the test version. But time and ownership are not settled yet.',
      strong: 'There is a named team. They have time to give. There is something beyond the paper that a buyer can test.',
      nextStep: 'Name the team. Say how much time each person can give. Say what exists beyond the paper.',
      experiment: {
        text: 'Name the smallest test version that could be tried, and the one person who would build it. Then ask them.',
        pass: 'Pass if a named person agrees to build it within 30 days.',
        timeframe: '14 days'
      }
    },
    market: {
      lesson: 'Pick one beachhead market first, a segment where buyers know each other.',
      weak: 'The market is "everyone", which means no one. No first group of buyers is named. No price has been tested.',
      mid: 'There is a group of buyers in mind. But its size is not known. No price has been tested with a real buyer.',
      strong: 'There is a named first group of buyers. Its size is known. A price has been tested with real buyers. There is a way to reach the first ten buyers.',
      nextStep: 'Name one first group of buyers, its size, and how to reach the first ten buyers.',
      experiment: {
        text: 'Name ten buyers in the first group of buyers. Contact five of them.',
        pass: 'Pass if three reply and one agrees to a talk.',
        timeframe: '14 days'
      }
    },
    competition: {
      lesson: 'Five Forces decide industry profitability: buyers, suppliers, substitutes, entrants, rivalry.',
      weak: 'No other way of doing it is named. There is no lasting edge. A rival could copy this and spend more than you.',
      mid: 'The other way of doing it is known in outline. But the edge is weak, or it has not been tested.',
      strong: 'There is a named other way of doing it. Its weak points are known. There is a lasting edge that a rival cannot copy cheaply.',
      nextStep: 'Name the other way buyers use today. Name the lasting edge that protects this.',
      experiment: {
        text: 'Write down the other way of doing it and its three weak points. Then ask two buyers what they would pay to change to yours.',
        pass: 'Pass if both buyers name a weak point that your paper fixes.',
        timeframe: '14 days'
      }
    },
    ip: {
      lesson: 'Treat intellectual property as a business asset, not a legal cost.',
      weak: 'Ownership is not confirmed. Nothing has been told to the university in writing. No check has been made that you are free to use the idea. This blocks everything else.',
      mid: 'Some of the ownership work is done. But ownership or the freedom to use the idea is still not confirmed.',
      strong: 'Ownership is settled. The university has been told in writing. The check that you are free to use the idea has been done.',
      nextStep: 'Confirm who owns the idea. Tell the technology transfer office in writing. Check that you are free to use the idea.',
      experiment: {
        text: 'Write to the technology transfer office. Ask who owns the idea. Ask if you need to tell the university about it in writing.',
        pass: 'Pass if you have a written answer within 14 days.',
        timeframe: '14 days'
      }
    },
    path: {
      lesson: 'Map the model in nine blocks: customers, value, channels, relationships, revenue, resources, activities, partners, costs.',
      weak: 'No route is chosen. No decision makers are named. No first steps are planned. So every choice will drift.',
      mid: 'There is a route in mind. But the decision makers and the first steps are not set yet.',
      strong: 'There is a chosen route, with a reason. The decision makers are named. The first steps have owners and dates.',
      nextStep: 'Choose the route. Name the decision makers. Set the first three steps, with owners and dates.',
      experiment: {
        text: 'Fill in the nine-box business plan for the chosen route.',
        pass: 'Pass if every box has a named entry, and the money box names a price a buyer has accepted.',
        timeframe: '21 days'
      }
    }
  };

  /* Words to know: plain meanings for the terms the report uses.
     Only the terms that actually appear in a given report are shown.
     Each entry lists the word shapes to look for in the report text. */
  var GLOSSARY = [
    { term: 'acquisition', meaning: 'One company buying another.', pats: ['\\bacquisition\\b'] },
    { term: 'angel investor', meaning: 'A rich person who invests their own money in a young company.', pats: ['\\bangels?\\b'] },
    { term: 'beachhead', meaning: 'The first small group of buyers you aim at.', pats: ['\\bbeachhead\\b'] },
    { term: 'business model canvas', meaning: 'A one-page plan with nine boxes that shows how a business will work.', pats: ['\\bbusiness model\\b', '\\bcanvas\\b'] },
    { term: 'commercialization', meaning: 'Turning a research paper into a product that people pay for.', pats: ['\\bcommercial\\w*'] },
    { term: 'data room', meaning: 'A folder of documents that proves a company is what it says it is.', pats: ['\\bdata room\\b'] },
    { term: 'deck', meaning: 'A short set of slides used to explain an idea to investors.', pats: ['\\bdeck\\b'] },
    { term: 'diligence', meaning: 'The careful checks a buyer or investor makes before paying.', pats: ['\\bdiligence\\b'] },
    { term: 'disclose', meaning: 'To tell your university in writing about your invention.', pats: ['\\bdisclos\\w*'] },
    { term: 'durable edge', meaning: 'A lasting advantage that a rival cannot copy easily.', pats: ['\\bdurable edge\\b'] },
    { term: 'equity', meaning: 'A share of a company.', pats: ['\\bequity\\b'] },
    { term: 'evidence', meaning: 'Proof from what buyers do, not from what they say.', pats: ['\\bevidence\\b'] },
    { term: 'freedom to operate', meaning: 'A check that no one else\'s patent stops you from using your idea.', pats: ['\\bfreedom to operate\\b'] },
    { term: 'funder', meaning: 'A person or group that gives money to a project or company.', pats: ['\\bfunder\\w*'] },
    { term: 'gate', meaning: 'A check you must pass before you move to the next stage.', pats: ['\\bgate\\b'] },
    { term: 'go-to-market', meaning: 'The plan for telling buyers about the product and selling it.', pats: ['\\bgo-to-market\\b'] },
    { term: 'grant', meaning: 'Money given for research or a project that you do not pay back.', pats: ['\\bgrants?\\b'] },
    { term: 'intellectual property (IP)', meaning: 'The ideas and inventions a person or company owns, such as a patent.', pats: ['\\bintellectual property\\b'] },
    { term: 'licence', meaning: 'Written permission to use an idea, for a fee.', pats: ['\\blicence\\b'] },
    { term: 'licensee', meaning: 'The company or person who pays to use an idea.', pats: ['\\blicensee\\b'] },
    { term: 'market', meaning: 'The people who might buy what you offer.', pats: ['\\bmarket\\b'] },
    { term: 'merger', meaning: 'Two companies joining into one.', pats: ['\\bmerger\\b'] },
    { term: 'Mom Test', meaning: 'A way of asking buyers questions so they cannot just be polite. You ask about what they did, not what they think.', pats: ['\\bmom test\\b'] },
    { term: 'OKR', meaning: 'A short list of goals with numbers that show if they were met.', pats: ['\\bokrs?\\b'] },
    { term: 'patent', meaning: 'A legal right that stops others from copying an invention for a set time.', pats: ['\\bpatent\\w*'] },
    { term: 'pilot', meaning: 'A small real trial with real users.', pats: ['\\bpilot\\w*'] },
    { term: 'prototype', meaning: 'The first simple working version, built to test the idea.', pats: ['\\bprototype\\b'] },
    { term: 'public listing', meaning: 'Selling shares of a company on the stock market.', pats: ['\\bpublic listing\\b', '\\blisting\\b'] },
    { term: 'scale', meaning: 'Growing the business to reach many more buyers.', pats: ['\\bscal\\w*'] },
    { term: 'spin-out', meaning: 'A new company started to sell the research.', pats: ['\\bspin-out\\b'] },
    { term: 'technology transfer office', meaning: 'The university office that helps turn research into products.', pats: ['\\btechnology transfer\\b'] },
    { term: 'term sheet', meaning: 'A short written list of the terms of an investment.', pats: ['\\bterm sheet\\b'] },
    { term: 'traction', meaning: 'Proof that real buyers are using or paying for something.', pats: ['\\btraction\\b'] },
    { term: 'TRL', meaning: 'Technology readiness level: a scale from 1 to 9 that shows how ready an idea is. 1 is just an idea. 9 is proven in real use.', pats: ['\\btrl\\b'] },
    { term: 'validate', meaning: 'To check that something is true or works.', pats: ['\\bvalidat\\w*'] },
    { term: 'valuation', meaning: 'How much a company is judged to be worth.', pats: ['\\bvaluation\\b'] },
    { term: 'venture capital', meaning: 'Money from a fund that invests in young companies in return for a share of the company.', pats: ['\\bventure capital\\b'] },
    { term: 'willingness to pay', meaning: 'How much a buyer will pay for something.', pats: ['\\bwillingness to pay\\b'] },
    { term: 'beta thalassemia', meaning: 'A blood disease that stops the body making enough healthy red blood cells.', pats: ['\\bthalassemia\\b'] },
    { term: 'Cas9', meaning: 'A protein that can cut DNA at a chosen place.', pats: ['\\bcas9\\b'] },
    { term: 'CRISPR', meaning: 'A tool that cuts DNA at a chosen place. It is based on a system bacteria use.', pats: ['\\bcrispr\\b'] },
    { term: 'DNA', meaning: 'The set of instructions inside every living cell.', pats: ['\\bdna\\b'] },
    { term: 'endonuclease', meaning: 'A protein that cuts DNA.', pats: ['\\bendonuclease\\b'] },
    { term: 'gene editing', meaning: 'Changing the DNA of a living thing.', pats: ['\\bgene editing\\b'] },
    { term: 'immune system', meaning: 'The body system that fights germs.', pats: ['\\bimmune system\\b'] },
    { term: 'mRNA', meaning: 'A molecule that tells a cell how to make a protein.', pats: ['\\bmrna\\b'] },
    { term: 'nucleoside', meaning: 'A building block of RNA.', pats: ['\\bnucleoside\\b'] },
    { term: 'perovskite', meaning: 'A type of crystal used to make solar cells.', pats: ['\\bperovskite\\b'] },
    { term: 'pseudouridine', meaning: 'A changed building block of RNA.', pats: ['\\bpseudouridine\\b'] },
    { term: 'RNA', meaning: 'A molecule that carries instructions from DNA.', pats: ['\\brna\\b'] },
    { term: 'sickle cell disease', meaning: 'A blood disease that changes the shape of red blood cells.', pats: ['\\bsickle cell\\b'] },
    { term: 'solar cell', meaning: 'A device that turns sunlight into power.', pats: ['\\bsolar cell\\b'] },
    { term: 'solar dryer', meaning: 'A box that uses the sun to dry food.', pats: ['\\bsolar dryer\\b'] },
    { term: 'Toll-like receptors', meaning: 'Parts of the immune system that spot germs.', pats: ['\\btoll-like receptors\\b'] },
    { term: 'vaccine', meaning: 'A medicine that teaches the body to fight a disease.', pats: ['\\bvaccines?\\b'] }
  ];

  /* Risk rules, in priority order. Each fires when its condition holds.
     Worded in plain language. */
  var RISK_RULES = [
    {
      id: 'ip', name: 'Ownership unconfirmed',
      test: function (a) { return a[18] <= 1; },
      consequence: 'You may offer or publish something you do not own. A buyer will walk away when they check.',
      reduce: 'Write to the technology transfer office and ask who owns the idea. Do not offer it to anyone until you have the answer.'
    },
    {
      id: 'evidence', name: 'No buyer contact',
      test: function (a) { return a[6] === 0; },
      consequence: 'You are building on views, not on what buyers do. The first real test may show that no one will pay.',
      reduce: 'Book five talks with buyers this week. Ask about what they did in the past, not about what they think.'
    },
    {
      id: 'market', name: 'No beachhead',
      test: function (a) { return a[12] === 0; },
      consequence: 'Trying to sell to everyone reaches no one. The launch will stall.',
      reduce: 'Pick one first group of buyers. Name ten buyers in it.'
    },
    {
      id: 'competition', name: 'No durable edge',
      test: function (a) { return a[16] === 0; },
      consequence: 'A rival can copy the idea and spend more than you.',
      reduce: 'Name the edge that protects this: patent, data, network or know-how. Check that it holds.'
    },
    {
      id: 'path', name: 'No route chosen',
      test: function (a) { return a[21] === 0; },
      consequence: 'Every choice drifts. Nothing gets done.',
      reduce: 'Choose licence, spin-out or service. Write down why.'
    },
    {
      id: 'problem', name: 'Pain assumed, not observed',
      test: function (a) { return a[2] === 0; },
      consequence: 'The problem may not exist as stated. The product would fix a problem only on paper.',
      reduce: 'See or measure the pain with real people who suffer from it.'
    },
    {
      id: 'solution', name: 'Advantage unproven',
      test: function (a) { return a[8] === 0; },
      consequence: 'Claims with no test will not stand up when a buyer or investor asks about them.',
      reduce: 'Run one test that measures your improvement against the other way of doing it.'
    },
    {
      id: 'readiness', name: 'Nothing beyond the paper',
      test: function (a) { return a[14] === 0; },
      consequence: 'A buyer has nothing to judge. The idea stays in the paper.',
      reduce: 'Build the smallest test version. Put it in front of one user.'
    }
  ];

  /* The three questions a funder or investor would ask next.
     VCs decide on team, market, traction and defensibility.
     A term sheet is economics versus control. */
  var FUNDER_QUESTIONS = [
    'Who is the team, and what have they built or sold before?',
    'How big is the beachhead, and how do you reach the first ten buyers?',
    'What traction exists, who has paid, piloted or pre-ordered, and what protects this from a rival?'
  ];

  /* Plain words for the verdict, used in the Figure 3 caption. */
  var VERDICT_PLAIN = {
    licence: 'You can now talk to a buyer or a company that wants to use your idea.',
    validate: 'Check with real buyers before you build anything.',
    service: 'Sell your knowledge as a service. Check the service offer with buyers first.',
    no: 'This paper holds no product to sell. Publish it and move on.'
  };

  /* Plain words for the pipeline note, by verdict. */
  var PLAIN_STAGE_NOTES = {
    licence: 'All fifteen stages are open. Do them in order, one after the other.',
    validate: 'Stages 1 to 3 are open. You can do them now. Stages 4 to 15 are closed. They open only after Stage 3 passes its check.',
    service: 'Stages 1 to 3 are open. You can do them now. Stages 4 to 15 are closed. They open only after the service offer is checked in Stage 3.',
    no: 'Only Stage 1 is open. The road map stops here.'
  };

  /* Plain words for the two next actions whose consultant wording was not
     plain. Every other next action is already plain and passes through. */
  var PLAIN_NEXT_ACTIONS = {
    evidence: 'Get one buyer to pay, try it, or order it in advance. Or run a test with a real user.',
    ip: 'Confirm who owns the idea. Tell the technology transfer office in writing. Check that you are free to use the idea.'
  };

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function barClass(score) {
    if (score < 5) return 'low';
    if (score < 7) return 'mid';
    return 'high';
  }

  function barColour(score) {
    if (score < 5) return '#B00000';
    if (score < 7) return '#FC5C1C';
    return '#2E7D32';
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
        consequence: 'A good result loses its value if you do nothing. Buyers move on. The paper gets old.',
        reduce: 'Set the first three steps, with owners and dates, this week. Then start them.'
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
        why: 'The proof and the ownership are both strong enough for a buyer to judge. Go to a licensee or a buyer at Stage 2. First, write down the ownership position.'
      };
    }
    if (key === 'service') {
      return {
        route: 'Service',
        why: 'What you know can be sold as a service. A product needs a lasting edge and a buyer who has proved it, and those are missing. Check the service offer in Stage 3.'
      };
    }
    if (key === 'no') {
      return {
        route: 'No route',
        why: 'The scores do not support any route. Publish the paper and move on. A fast, honest no saves months, and the cost of a patent that would never pay.'
      };
    }
    var lean = ip >= 6 ? 'A licence is the likely route once Stage 3 passes, because the ownership is already strong.' : 'The route is not decided yet. Wait until Stage 3 gives proof. Then choose using that proof.';
    return {
      route: 'Not decided yet',
      why: 'Checking with buyers comes first. ' + lean
    };
  }

  /* 30-day plan, week by week, built from the gaps. Plain words. */
  function buildPlan(result) {
    var gaps = result.dimensions.filter(function (dim) { return dim.score < 5; });
    var gapIds = gaps.map(function (dim) { return dim.id; });
    function has(id) { return gapIds.indexOf(id) !== -1; }
    var week1 = [];
    if (has('problem')) week1.push('Talk to five people who suffer the problem this week, using Mom Test rules.');
    if (has('evidence')) week1.push('Run one test with a real user. Write down the result.');
    if (has('market')) week1.push('Name ten buyers in the first group of buyers. Contact five of them.');
    if (week1.length === 0) week1.push('Check the strongest findings in one talk with a buyer.');
    week1.push('Write down every answer and every piece of proof in the evidence notes.');
    var week2 = [];
    if (has('ip')) week2.push('Write to the technology transfer office and ask who owns the idea.');
    if (has('path')) week2.push('Choose the route: licence, spin-out or service. Write down why.');
    if (has('competition')) week2.push('Write down the other way of doing it and its three weak points.');
    if (week2.length === 0) week2.push('Get the ownership position in writing. Name the decision makers.');
    week2.push('Check the week 1 results against the pass rules.');
    var week3 = [];
    if (has('solution')) week3.push('Show the one-sentence improvement to three buyers.');
    if (has('market')) week3.push('Test the price with the buyers who replied. Write down what they will pay.');
    if (has('readiness')) week3.push('Name the smallest prototype and the person who will build it.');
    if (week3.length === 0) week3.push('Test the price with three buyers. Write down what they will pay.');
    week3.push('Fill in the nine-box business plan for the chosen route.');
    var week4 = [];
    week4.push('Check all tests against their pass rules.');
    week4.push('Decide: licence it, check it more, sell it as a service, or stop.');
    week4.push('Write the decision down, with the proof behind it.');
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

  function plainStageNote(verdictKey) {
    return PLAIN_STAGE_NOTES[verdictKey] || PLAIN_STAGE_NOTES.validate;
  }

  function plainNextAction(dimId, text) {
    return PLAIN_NEXT_ACTIONS[dimId] || text;
  }

  function joinNames(names) {
    return names.join(', ');
  }

  /* Figure 1: the eight dimension scores as a bar chart, inline SVG. */
  function figureScores(result) {
    var rows = '';
    for (var i = 0; i < result.dimensions.length; i++) {
      var dim = result.dimensions[i];
      var yText = 22 + i * 22;
      var yBar = 11 + i * 22;
      rows += '<text x="0" y="' + yText + '" font-family="Liberation Sans, Arial, sans-serif" font-size="11" fill="currentColor">' + escapeHtml(dim.name) + '</text>' +
        '<rect x="130" y="' + yBar + '" width="300" height="14" fill="#E9E4E1"/>' +
        '<rect x="130" y="' + yBar + '" width="' + (dim.score * 30) + '" height="14" fill="' + barColour(dim.score) + '"/>' +
        '<text x="440" y="' + yText + '" font-family="Liberation Sans, Arial, sans-serif" font-size="11" fill="currentColor">' + dim.score + ' / 10</text>';
    }
    var strong = [], weak = [];
    for (var d = 0; d < result.dimensions.length; d++) {
      if (result.dimensions[d].score >= 7) strong.push(result.dimensions[d].name);
      if (result.dimensions[d].score < 5) weak.push(result.dimensions[d].name);
    }
    var caption = 'Each bar is one area of the paper, scored out of 10. Green bars (7 or more) are strong. Orange bars (5 or 6) are in the middle. Red bars (under 5) are weak. ';
    if (strong.length > 0) caption += 'For this paper, the strongest areas are ' + joinNames(strong) + '. ';
    else caption += 'For this paper, no area scored 7 or more. ';
    if (weak.length > 0) {
      caption += 'The weakest areas are ' + joinNames(weak) + '.';
    } else {
      var min = 10;
      for (var m = 0; m < result.dimensions.length; m++) {
        if (result.dimensions[m].score < min) min = result.dimensions[m].score;
      }
      var lowest = [];
      for (var l = 0; l < result.dimensions.length; l++) {
        if (result.dimensions[l].score === min) lowest.push(result.dimensions[l].name);
      }
      if (lowest.length <= 3) {
        caption += 'No area is weak. The lowest scores are ' + lowest.map(function (n) { return n + ' (' + min + ')'; }).join(', ') + '.';
      } else {
        caption += 'No area is weak. The lowest score is ' + min + ', in ' + lowest.slice(0, 3).join(', ') + ' and ' + (lowest.length - 3) + ' more.';
      }
    }
    return '<p class="fig-title">Figure 1: Your scores at a glance</p>' +
      '<figure class="report-figure"><svg width="100%" viewBox="0 0 520 192" style="max-width:520px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dimension scores chart">' + rows + '</svg>' +
      '<figcaption>' + escapeHtml(caption) + '</figcaption></figure>';
  }

  /* Figure 2: the fifteen stages as a road map, inline SVG.
     Three columns, five rows, serpentine order. */
  function figureRoadmap(stages, open) {
    var cols = [0, 176, 352];
    var rowsY = [24, 76, 128, 180, 232];
    var boxW = 168, boxH = 40;
    function pos(n) {
      var row = Math.floor((n - 1) / 3);
      var inRow = (n - 1) % 3;
      var col = (row % 2 === 0) ? inRow : 2 - inRow;
      return { x: cols[col], y: rowsY[row], col: col, row: row };
    }
    function centre(n) {
      var p = pos(n);
      return { x: p.x + boxW / 2, y: p.y + boxH / 2 };
    }
    var arrows = '';
    for (var n = 1; n < 15; n++) {
      var a = pos(n), b = pos(n + 1);
      if (a.row === b.row) {
        var y = a.y + boxH / 2;
        var x1 = (a.col < b.col) ? a.x + boxW : a.x;
        var x2 = (a.col < b.col) ? b.x : b.x + boxW;
        arrows += '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#FC5C1C" stroke-width="1.5"/>';
        if (a.col < b.col) arrows += '<polygon points="' + x2 + ',' + (y - 4) + ' ' + x2 + ',' + (y + 4) + ' ' + (x2 + 6) + ',' + y + '" fill="#FC5C1C"/>';
        else arrows += '<polygon points="' + x2 + ',' + (y - 4) + ' ' + x2 + ',' + (y + 4) + ' ' + (x2 - 6) + ',' + y + '" fill="#FC5C1C"/>';
      } else {
        var c1 = centre(n), c2 = centre(n + 1);
        arrows += '<line x1="' + c1.x + '" y1="' + (a.y + boxH) + '" x2="' + c2.x + '" y2="' + b.y + '" stroke="#FC5C1C" stroke-width="1.5"/>';
        arrows += '<polygon points="' + (c2.x - 4) + ',' + b.y + ' ' + (c2.x + 4) + ',' + b.y + ' ' + c2.x + ',' + (b.y + 6) + '" fill="#FC5C1C"/>';
      }
    }
    var boxes = '';
    for (var s = 0; s < stages.length; s++) {
      var stage = stages[s];
      var p = pos(stage.n);
      var isOpen = open.indexOf(stage.n) !== -1;
      var fill = isOpen ? '#FC5C1C' : '#E9E4E1';
      var textFill = isOpen ? '#FFFEFB' : '#555555';
      boxes += '<rect x="' + p.x + '" y="' + p.y + '" width="' + boxW + '" height="' + boxH + '" rx="4" fill="' + fill + '"/>' +
        '<text x="' + (p.x + 8) + '" y="' + (p.y + 13) + '" font-family="Liberation Sans, Arial, sans-serif" font-weight="bold" font-size="8" fill="' + textFill + '">Stage ' + stage.n + '</text>' +
        '<text x="' + (p.x + 8) + '" y="' + (p.y + 25) + '" font-family="Liberation Sans, Arial, sans-serif" font-weight="bold" font-size="8" fill="' + textFill + '">' + escapeHtml(stage.name) + '</text>';
    }
    var caption = 'The 15 steps, in order. The orange boxes are open: you can do them now. ';
    if (open.length === 15) {
      caption += 'All 15 steps are open for this paper. Do them in order, one after the other.';
    } else {
      var nOpen = open.length;
      var openText = nOpen === 1 ? 'Step 1 is open' : 'Steps 1 to ' + nOpen + ' are open';
      var closedText = nOpen === 1 ? 'Steps 2 to 15 are closed' : 'Steps ' + (nOpen + 1) + ' to 15 are closed';
      caption += 'The grey boxes are closed: they open later, after the step before them passes its check. For this paper, ' + openText + ' and ' + closedText + '.';
    }
    return '<p class="fig-title">Figure 2: Your road map</p>' +
      '<figure class="report-figure"><svg width="100%" viewBox="0 0 520 272" style="max-width:520px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fifteen-stage road map">' +
      '<rect x="0" y="4" width="12" height="10" fill="#FC5C1C"/><text x="16" y="13" font-family="Liberation Sans, Arial, sans-serif" font-size="9" fill="currentColor">Open now</text>' +
      '<rect x="86" y="4" width="12" height="10" fill="#E9E4E1"/><text x="102" y="13" font-family="Liberation Sans, Arial, sans-serif" font-size="9" fill="currentColor">Closed for now</text>' +
      arrows + boxes + '</svg>' +
      '<figcaption>' + escapeHtml(caption) + '</figcaption></figure>';
  }

  /* Figure 3: the overall score on a 0 to 10 line with the verdict bands. */
  function figureStand(result) {
    var x = 30 + result.overall * 46;
    var labelX = Math.max(55, Math.min(465, x));
    var caption = 'The line runs from 0 to 10. Scores under 5 mean Not commercializable. Scores from 5 to under 7 mean Validate first. Scores of 7 or more usually mean Licence-ready, if the Evidence and Intellectual Property scores are also 6 or more. If they are not, the verdict is Validate first. The dot shows this paper\'s score of ' + result.overall.toFixed(1) + '. So the verdict is ' + result.verdict + ': ' + VERDICT_PLAIN[result.verdictKey] + ' ';
    if (result.verdictKey === 'service') {
      caption += 'The other verdicts are Licence-ready, Validate first and Not commercializable.';
    } else {
      caption += 'There is one more verdict, Build a service. It is used when the solution is strong and the team is ready, but the overall score is still under 5.';
    }
    return '<p class="fig-title">Figure 3: Where your paper stands</p>' +
      '<figure class="report-figure"><svg width="100%" viewBox="0 0 520 80" style="max-width:520px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Verdict number line">' +
      '<rect x="30" y="24" width="230" height="18" fill="#B00000"/>' +
      '<rect x="260" y="24" width="92" height="18" fill="#FC5C1C"/>' +
      '<rect x="352" y="24" width="138" height="18" fill="#2E7D32"/>' +
      '<line x1="30" y1="42" x2="30" y2="46" stroke="currentColor" stroke-width="1"/><text x="30" y="58" font-family="Liberation Sans, Arial, sans-serif" font-size="9" fill="currentColor" text-anchor="middle">0</text>' +
      '<line x1="260" y1="42" x2="260" y2="46" stroke="currentColor" stroke-width="1"/><text x="260" y="58" font-family="Liberation Sans, Arial, sans-serif" font-size="9" fill="currentColor" text-anchor="middle">5</text>' +
      '<line x1="352" y1="42" x2="352" y2="46" stroke="currentColor" stroke-width="1"/><text x="352" y="58" font-family="Liberation Sans, Arial, sans-serif" font-size="9" fill="currentColor" text-anchor="middle">7</text>' +
      '<line x1="490" y1="42" x2="490" y2="46" stroke="currentColor" stroke-width="1"/><text x="490" y="58" font-family="Liberation Sans, Arial, sans-serif" font-size="9" fill="currentColor" text-anchor="middle">10</text>' +
      '<text x="145" y="72" font-family="Liberation Sans, Arial, sans-serif" font-weight="bold" font-size="8" fill="currentColor" text-anchor="middle">Not commercializable</text>' +
      '<text x="306" y="72" font-family="Liberation Sans, Arial, sans-serif" font-weight="bold" font-size="8" fill="currentColor" text-anchor="middle">Validate first</text>' +
      '<text x="421" y="72" font-family="Liberation Sans, Arial, sans-serif" font-weight="bold" font-size="8" fill="currentColor" text-anchor="middle">Licence-ready</text>' +
      '<polygon points="' + x + ',24 ' + (x - 6) + ',14 ' + (x + 6) + ',14" fill="#FC5C1C"/>' +
      '<circle cx="' + x + '" cy="33" r="5" fill="#1E0B11"/><circle cx="' + x + '" cy="33" r="2" fill="#FFFEFB"/>' +
      '<text x="' + labelX + '" y="10" font-family="Liberation Sans, Arial, sans-serif" font-weight="bold" font-size="9" fill="currentColor" text-anchor="middle">This paper: ' + result.overall.toFixed(1) + '</text>' +
      '</svg><figcaption>' + escapeHtml(caption) + '</figcaption></figure>';
  }

  /* Words to know box: the glossary terms that appear in the report. */
  function buildWordsToKnow(reportHtml) {
    var text = reportHtml.replace(/<[^>]+>/g, ' ');
    var found = [];
    for (var i = 0; i < GLOSSARY.length; i++) {
      var entry = GLOSSARY[i];
      for (var p = 0; p < entry.pats.length; p++) {
        var re = new RegExp(entry.pats[p], 'i');
        if (re.test(text)) { found.push(entry); break; }
      }
    }
    if (found.length === 0) return '';
    found.sort(function (a, b) {
      var x = a.term.toLowerCase(), y = b.term.toLowerCase();
      return x < y ? -1 : (x > y ? 1 : 0);
    });
    var html = '<h3>Words to know</h3>';
    html += '<p>Some words in this report need a short explanation. Here they are, in plain words.</p>';
    html += '<table class="words"><tr><th>Word</th><th>What it means</th></tr>';
    for (var f = 0; f < found.length; f++) {
      html += '<tr><td><strong>' + escapeHtml(found[f].term) + '</strong></td><td>' + escapeHtml(found[f].meaning) + '</td></tr>';
    }
    html += '</table>';
    return html;
  }

  /* Full consultant report HTML. data carries everything app.js computed.
     Written in plain language, with a Words to know box, exactly three
     figures, and a prices section, so it matches the sample reports. */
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
    html += '<p class="small"><i>Private: this report is for the researcher only. The paper was not used to train a computer model.</i></p>';

    html += '<p class="score-line">Overall score: ' + result.overall.toFixed(1) + ' out of 10</p>';
    html += '<div class="verdict-box verdict-' + result.verdictKey + '"><h3>Verdict: ' + result.verdict + '</h3>';
    html += '<p>' + escapeHtml(data.verdictMeaning) + '</p>';
    html += '<p>Rule applied: ' + escapeHtml(result.rule) + '</p></div>';

    /* Executive summary. */
    html += '<h3>Executive summary</h3>';
    html += '<div class="exec-summary"><p>' + escapeHtml(summary.verdictSentence) + '</p>';
    html += '<p>Strongest dimensions: ' + summary.strongest.map(function (d) { return escapeHtml(d.name) + ' (' + d.score + ' / 10)'; }).join(', ') + '.</p>';
    html += '<p>Biggest problem: ' + escapeHtml(summary.blocker.name) + ' (' + summary.blocker.score + ' / 10). ' + escapeHtml(bandText(summary.blocker.id, summary.blocker.score)) + '</p>';
    html += '<p>Single most important next step: ' + escapeHtml(summary.nextStep) + '</p></div>';

    /* Figure 3: where the paper stands. */
    html += figureStand(result);

    /* Words to know box, placed after Figure 3. Built from the full
       report text, so it covers every term the report uses. */
    html += '<!--WORDS-->';

    /* Scores per dimension, with Figure 1. */
    html += '<h3>Scores per dimension</h3>';
    html += '<p>Each dimension has 3 questions. Each question is worth 0, 1 or 2 points. So each dimension has at most 6 points. To get the score out of 10, divide the points by 6 and multiply by 10. Then round it to a whole number. The overall score is the average of the eight dimension scores. It is given to one decimal place.</p>';
    html += figureScores(result);

    /* Per-dimension analysis. */
    html += '<h3>Analysis per dimension</h3>';
    for (var a = 0; a < result.dimensions.length; a++) {
      var dm = result.dimensions[a];
      var g = DIMENSION_GUIDANCE[dm.id];
      html += '<div class="analysis"><h4>' + escapeHtml(dm.name) + ': ' + dm.score + ' / 10 (' + dm.points + ' points out of 6)</h4>';
      html += '<p>' + escapeHtml(bandText(dm.id, dm.score)) + '</p>';
      html += '<p class="cite">Knowledge: ' + escapeHtml(g.lesson) + '</p>';
      html += '<p><strong>Next step:</strong> ' + escapeHtml(g.nextStep) + '</p>';
      if (notes[dm.id]) html += '<p><strong>Your evidence notes:</strong> ' + escapeHtml(notes[dm.id]) + '</p>';
      if (followUps[dm.id]) html += '<p><strong>Your follow-up answer:</strong> ' + escapeHtml(followUps[dm.id]) + '</p>';
      html += '</div>';
    }

    /* Gaps to close (kept from version 1). */
    var gaps = result.dimensions.filter(function (dim) { return dim.score < 5; });
    html += '<h3>Gaps to close</h3>';
    if (gaps.length === 0) {
      html += '<p>No dimension scored below 5. The next step is the road map below.</p>';
    } else {
      html += '<ul class="gap-list">';
      for (var gg = 0; gg < gaps.length; gg++) {
        html += '<li><span class="gap-dim">' + escapeHtml(gaps[gg].name) + ' (' + gaps[gg].score + ' / 10):</span> ' + escapeHtml(plainNextAction(gaps[gg].id, nextActions[gaps[gg].id])) + '</li>';
      }
      html += '</ul>';
    }

    /* Next experiments. */
    html += '<h3>Next experiments</h3>';
    if (experiments.length === 0) {
      html += '<p>No dimension scored below 5, so no tests are needed. The next step is the road map below.</p>';
    } else {
      html += '<p>There is one test for each weak dimension. Each test has a pass rule and a time limit. A test that fails is still useful. It tells you what to change.</p>';
      html += '<table class="detail"><tr><th>Dimension</th><th>Experiment</th><th>Pass if</th><th>Time frame</th></tr>';
      for (var e = 0; e < experiments.length; e++) {
        var ex = experiments[e];
        html += '<tr><td>' + escapeHtml(ex.dimension) + ' (' + ex.score + ' / 10)</td><td>' + escapeHtml(ex.text) + '</td><td>' + escapeHtml(ex.pass) + '</td><td>' + escapeHtml(ex.timeframe) + '</td></tr>';
      }
      html += '</table>';
    }

    /* 30-day action plan. */
    html += '<h3>30-day action plan</h3>';
    html += '<p>This plan runs week by week. The first three steps name the owner. Fill in the dates before you start.</p>';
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
    html += '<p>Here are the three questions a funder or investor would ask next:</p><ol class="gap-list">';
    for (var fq = 0; fq < FUNDER_QUESTIONS.length; fq++) {
      html += '<li>' + escapeHtml(FUNDER_QUESTIONS[fq]) + '</li>';
    }
    html += '</ol>';

    /* Fifteen-stage pipeline, with Figure 2. */
    html += '<h3>The fifteen-stage pipeline</h3>';
    html += '<p>' + escapeHtml(plainStageNote(result.verdictKey)) + '</p>';
    html += figureRoadmap(stages, open);
    html += '<ol class="stage-list">';
    for (var s = 0; s < stages.length; s++) {
      var stage = stages[s];
      var isOpen = open.indexOf(stage.n) !== -1;
      html += '<li class="' + (isOpen ? '' : 'blocked') + '"><h4>Stage ' + stage.n + ': ' + escapeHtml(stage.name) + '</h4>' +
        '<p>' + escapeHtml(stage.tasks) + '</p>' +
        '<p>Owner: ' + escapeHtml(stage.owner) + '</p>' +
        '<p>Time frame: ' + escapeHtml(stage.timeframe) + '</p>' +
        '<p>Cost: ' + escapeHtml(stage.cost) + '</p>' +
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
    html += '<p>Biggest problem: ' + escapeHtml(summary.blocker.name) + '.</p>';
    html += '<p>Next step: ' + escapeHtml(summary.nextStep) + '</p>';
    html += '<p>Route: ' + escapeHtml(route.route) + '.</p>';
    if (dateStr) html += '<p>Date: ' + escapeHtml(dateStr) + '.</p>';
    html += '</div>';

    /* Scoring transparency (kept from version 1). */
    html += '<h3>How the score was worked out</h3>';
    html += '<p class="small">Each dimension has 3 questions. Each question is worth 0, 1 or 2 points. So each dimension has at most 6 points. To get the score out of 10, divide the points by 6 and multiply by 10. Then round it to a whole number. The overall score is the average of the eight dimension scores. It is given to one decimal place.</p>';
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

    /* Prices and next step. */
    html += '<h3>Prices and next step</h3>';
    html += '<table class="detail"><tr><th>What</th><th>Price</th><th>What it covers</th></tr>';
    html += '<tr><td><strong>Free assessment</strong></td><td>Free</td><td>Upload a paper, answer 24 questions, get the verdict and the scores.</td></tr>';
    html += '<tr><td><strong>Pipeline report</strong></td><td>$24.50</td><td>The full consultant report: scores, gaps, experiments, 30-day plan, risk register, route and funding, and the fifteen-stage pipeline.</td></tr>';
    html += '<tr><td><strong>Researcher plan</strong></td><td>$9.50 per month</td><td>Save and compare assessments in the browser, and keep the reports.</td></tr>';
    html += '<tr><td><strong>Institutional subscriptions</strong></td><td>From $245 per month</td><td>Portfolio triage for universities and institutes.</td></tr></table>';
    html += '<p>All prices are PROPOSED.</p>';
    html += '<p><strong>Next step: take the free assessment.</strong> Upload a paper at sciprise-wadzanidauda-4317.vercel.app, answer the 24 questions, and get the full report for your own paper.</p>';
    html += '<p class="small">Prepared by Sciprise, a project of the Academic and Grant Writing Enclave. Founder: Wadzani Dauda Palnam, PhD, D.D., FSPR, FLS.</p>';

    /* Words to know box, built from the report text above. */
    var words = buildWordsToKnow(html);
    html = html.replace('<!--WORDS-->', words);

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
      GLOSSARY: GLOSSARY,
      RISK_RULES: RISK_RULES,
      FUNDER_QUESTIONS: FUNDER_QUESTIONS,
      VERDICT_PLAIN: VERDICT_PLAIN,
      PLAIN_STAGE_NOTES: PLAIN_STAGE_NOTES,
      PLAIN_NEXT_ACTIONS: PLAIN_NEXT_ACTIONS,
      weakDimensions: weakDimensions,
      executiveSummary: executiveSummary,
      buildExperiments: buildExperiments,
      buildRisks: buildRisks,
      recommendRoute: recommendRoute,
      buildPlan: buildPlan,
      plainStageNote: plainStageNote,
      plainNextAction: plainNextAction,
      figureScores: figureScores,
      figureRoadmap: figureRoadmap,
      figureStand: figureStand,
      buildWordsToKnow: buildWordsToKnow,
      buildReport: buildReport,
      renderCompare: renderCompare,
      escapeHtml: escapeHtml
    };
  }

  if (typeof window !== 'undefined') {
    window.ScipriseConsultant = {
      DIMENSION_GUIDANCE: DIMENSION_GUIDANCE,
      GLOSSARY: GLOSSARY,
      RISK_RULES: RISK_RULES,
      FUNDER_QUESTIONS: FUNDER_QUESTIONS,
      VERDICT_PLAIN: VERDICT_PLAIN,
      PLAIN_STAGE_NOTES: PLAIN_STAGE_NOTES,
      PLAIN_NEXT_ACTIONS: PLAIN_NEXT_ACTIONS,
      weakDimensions: weakDimensions,
      executiveSummary: executiveSummary,
      buildExperiments: buildExperiments,
      buildRisks: buildRisks,
      recommendRoute: recommendRoute,
      buildPlan: buildPlan,
      plainStageNote: plainStageNote,
      plainNextAction: plainNextAction,
      figureScores: figureScores,
      figureRoadmap: figureRoadmap,
      figureStand: figureStand,
      buildWordsToKnow: buildWordsToKnow,
      buildReport: buildReport,
      renderCompare: renderCompare
    };
  }
})();
