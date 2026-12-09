'use strict';

const SAMPLES = {
  mixed: {
    claim: [
      'The city council approved 40 new electric buses for the northern routes.',
      'The transport department said the buses will cut diesel use by 60 percent in the first year.',
      'Mayor Rao announced free rides for students on all city buses from January.'
    ].join(' '),
    source: [
      'On Tuesday the city council approved 40 new electric buses for the northern routes, officials confirmed.',
      'The transport department said the electric buses will cut diesel use by 25 percent in the first year.',
      'The council also discussed a proposal for student concessions, but no decision was announced.'
    ].join(' ')
  },
  clean: {
    claim: [
      'The library extended its opening hours to 10 pm on weekdays.',
      'Membership rose to 12,400 readers this year, the library reported.'
    ].join(' '),
    source: [
      'The central library extended its opening hours to 10 pm on weekdays from this month.',
      'Membership rose to 12,400 readers this year, the library reported in its annual review.'
    ].join(' ')
  },
  inflated: {
    claim: [
      'Our app reached 2 million downloads in its first month.',
      'Revenue grew 300 percent after the launch, the founder said.',
      'The startup signed a partnership with Google for cloud credits.'
    ].join(' '),
    source: [
      'The app reached 200,000 downloads in its first month, the company blog stated.',
      'Revenue grew 30 percent after the launch, the founder said in an interview.',
      'The team is exploring cloud credit programmes from several providers.'
    ].join(' ')
  }
};

const $ = id => document.getElementById(id);
let lastReport = null;

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

document.querySelectorAll('[data-sample]').forEach(btn => {
  btn.addEventListener('click', () => {
    const s = SAMPLES[btn.dataset.sample];
    $('claim').value = s.claim;
    $('source').value = s.source;
    runCheck(false);
  });
});

$('clear').addEventListener('click', () => {
  $('claim').value = '';
  $('source').value = '';
  $('results-panel').hidden = true;
  $('hint').textContent = '';
  lastReport = null;
  if (window.ReceiptScene) window.ReceiptScene.update(null);
});

$('run').addEventListener('click', () => runCheck(true));

function runCheck(scroll) {
  const claim = $('claim').value.trim();
  const source = $('source').value.trim();
  if (!claim || !source) {
    $('hint').textContent = 'Paste both the claim text and the source text first.';
    return;
  }
  const report = window.ReceiptCheck.check(claim, source);
  lastReport = report;
  if (!report.total) {
    $('hint').textContent = 'No checkable claims found — try full sentences with numbers, names, or events.';
    $('results-panel').hidden = true;
    return;
  }
  $('hint').textContent = '';
  $('summary').innerHTML =
    '<div class="stat"><b>' + report.total + '</b><span>Claims</span></div>' +
    '<div class="stat ok"><b>' + report.counts.Supported + '</b><span>Supported</span></div>' +
    '<div class="stat warn"><b>' + report.counts.Distorted + '</b><span>Distorted</span></div>' +
    '<div class="stat bad"><b>' + report.counts['Not found'] + '</b><span>Not found</span></div>' +
    '<div class="stat"><b>' + report.survivalRate + '%</b><span>Survival rate</span></div>';

  $('results').innerHTML = report.results.map(r =>
    '<article class="card ' + r.verdict.replace(' ', '') + '">' +
      '<span class="verdict">' + esc(r.verdict) + '</span>' +
      '<p class="claim">' + esc(r.claim) + '</p>' +
      '<p class="why">' + esc(r.reason) + '</p>' +
      (r.receipt ? '<blockquote class="receipt">“' + esc(r.receipt) + '”</blockquote>' : '') +
      '<p class="meta">' + r.score + '% key-term match · checkable because: ' + esc(r.reasons.join(', ')) +
      (r.matchedTerms.length ? ' · matched: ' + esc(r.matchedTerms.slice(0, 8).join(', ')) : '') + '</p>' +
    '</article>'
  ).join('');

  $('results-panel').hidden = false;
  if (window.ReceiptScene) window.ReceiptScene.update(report);
  if (scroll) $('results-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('copy').addEventListener('click', async () => {
  if (!lastReport) return;
  try {
    await navigator.clipboard.writeText(window.ReceiptCheck.toMarkdown(lastReport));
    $('copy-hint').textContent = 'Report copied.';
  } catch (e) {
    $('copy-hint').textContent = 'Copy failed in this browser — select the results manually.';
  }
});

// Preload the Mixed bag sample so the first screen shows the 3D scene
// populated with real verdict data.
$('claim').value = SAMPLES.mixed.claim;
$('source').value = SAMPLES.mixed.source;
runCheck(false);
