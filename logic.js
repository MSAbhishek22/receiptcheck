/* ReceiptCheck core logic — deterministic, no network, no API key.
   Fresh in-window prototype reusing claim-checking ideas from the author's
   earlier StaleCheck/Verity work (disclosed in README). */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ReceiptCheck = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STOP = new Set(('the a an and or of to in on for with by at from as is are was were be been being ' +
    'it its this that these those there their they he she we you i his her our your my ' +
    'will would can could should may might must shall do does did done have has had having ' +
    'than then so such into over under after before between about against through during ' +
    'more most other some any only own same too very just also').split(' '));

  const NEGATIONS = new Set(['not', 'no', 'never', 'none', 'neither', 'nor', 'without',
    "isn't", "aren't", "wasn't", "weren't", "doesn't", "don't", "didn't", "cannot", "can't", 'fails', 'failed', 'refused', 'denied']);

  function splitSentences(text) {
    return String(text || '')
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  function tokens(text) {
    return (String(text || '').toLowerCase().match(/[a-z0-9][a-z0-9'’-]*/g) || [])
      .map(t => t.replace(/’/g, "'"));
  }

  function contentTokens(text) {
    return tokens(text).filter(t => !STOP.has(t) && t.length > 2);
  }

  function numbers(text) {
    const found = String(text || '').match(/\d[\d,]*(?:\.\d+)?%?/g) || [];
    return found.map(n => n.replace(/,/g, '').replace(/%$/, ''));
  }

  function entities(text) {
    // Capitalised words that are not the first word of a sentence.
    const words = String(text || '').split(/\s+/);
    const out = [];
    words.forEach((w, i) => {
      const clean = w.replace(/[^A-Za-z0-9-]/g, '');
      if (i > 0 && /^[A-Z][a-z]+/.test(clean) && !STOP.has(clean.toLowerCase())) out.push(clean);
    });
    return [...new Set(out)];
  }

  function hasNegation(text) {
    return tokens(text).some(t => NEGATIONS.has(t));
  }

  function checkableReasons(sentence) {
    const reasons = [];
    if (numbers(sentence).length) reasons.push('contains a number/date');
    if (entities(sentence).length) reasons.push('names a person/place/org');
    if (/\b(announced|launched|released|reported|said|won|lost|increased|decreased|rose|fell|signed|approved|banned|opened|closed)\b/i.test(sentence)) {
      reasons.push('states an event');
    }
    if (!reasons.length && contentTokens(sentence).length >= 5) reasons.push('factual statement');
    return reasons;
  }

  function extractClaims(text) {
    return splitSentences(text)
      .map(sentence => ({ text: sentence, reasons: checkableReasons(sentence) }))
      .filter(c => contentTokens(c.text).length >= 3 && c.reasons.length > 0);
  }

  function overlapScore(claimTokens, sourceTokens) {
    if (!claimTokens.length) return 0;
    const sourceSet = new Set(sourceTokens);
    const matched = claimTokens.filter(t => sourceSet.has(t));
    return { score: matched.length / claimTokens.length, matched: [...new Set(matched)] };
  }

  function checkClaim(claim, sourceSentences) {
    const claimTokens = [...new Set(contentTokens(claim.text))];
    let best = null;
    for (const src of sourceSentences) {
      const { score, matched } = overlapScore(claimTokens, contentTokens(src));
      if (!best || score > best.score) best = { sentence: src, score, matched };
    }
    const claimNumbers = numbers(claim.text);
    const sourceNumbers = best ? numbers(best.sentence) : [];
    const missingNumbers = claimNumbers.filter(n => !sourceNumbers.includes(n));
    const claimEntities = entities(claim.text);
    const sourceLower = best ? best.sentence.toLowerCase() : '';
    const missingEntities = claimEntities.filter(e => !sourceLower.includes(e.toLowerCase()));
    const negationFlip = best ? hasNegation(claim.text) !== hasNegation(best.sentence) : false;

    let verdict, reason;
    if (!best || best.score < 0.35) {
      verdict = 'Not found';
      reason = 'No source sentence covers this claim.';
    } else if (missingNumbers.length && best.score >= 0.4) {
      verdict = 'Distorted';
      reason = 'Topic matches the source, but number(s) ' + missingNumbers.join(', ') +
        ' do not appear in the matching source sentence' +
        (sourceNumbers.length ? ' (source says ' + sourceNumbers.join(', ') + ').' : '.');
    } else if (negationFlip && best.score >= 0.5) {
      verdict = 'Distorted';
      reason = 'The claim flips the negation of the matching source sentence.';
    } else if (missingEntities.length && best.score >= 0.55) {
      verdict = 'Distorted';
      reason = 'Mostly matches, but ' + missingEntities.join(', ') + ' is not in the matching source sentence.';
    } else if (best.score >= 0.5) {
      verdict = 'Supported';
      reason = 'The matching source sentence covers the claim\u2019s key terms' +
        (claimNumbers.length ? ' and its numbers.' : '.');
    } else {
      verdict = 'Distorted';
      reason = 'Only part of the claim is covered by the closest source sentence.';
    }

    return {
      claim: claim.text,
      reasons: claim.reasons,
      verdict,
      reason,
      score: best ? Math.round(best.score * 100) : 0,
      receipt: best && best.score >= 0.2 ? best.sentence : null,
      matchedTerms: best ? best.matched : [],
      claimNumbers,
      sourceNumbers,
      missingNumbers,
      missingEntities
    };
  }

  function check(claimText, sourceText) {
    const claims = extractClaims(claimText);
    const sourceSentences = splitSentences(sourceText);
    const results = claims.map(c => checkClaim(c, sourceSentences));
    const counts = { Supported: 0, Distorted: 0, 'Not found': 0 };
    results.forEach(r => { counts[r.verdict] += 1; });
    const total = results.length;
    return {
      results,
      counts,
      total,
      survivalRate: total ? Math.round((counts.Supported / total) * 100) : 0
    };
  }

  function toMarkdown(report) {
    const lines = ['# ReceiptCheck report', '',
      'Claims checked: ' + report.total +
      ' · Supported: ' + report.counts.Supported +
      ' · Distorted: ' + report.counts.Distorted +
      ' · Not found: ' + report.counts['Not found'] +
      ' · Survival rate: ' + report.survivalRate + '%', ''];
    report.results.forEach((r, i) => {
      lines.push('## ' + (i + 1) + '. ' + r.verdict + ' (' + r.score + '% term match)');
      lines.push('Claim: ' + r.claim);
      lines.push('Why: ' + r.reason);
      if (r.receipt) lines.push('Receipt: "' + r.receipt + '"');
      lines.push('');
    });
    lines.push('Generated by ReceiptCheck — deterministic term/number matching, not a fact-check verdict by a human.');
    return lines.join('\n');
  }

  return { splitSentences, contentTokens, numbers, entities, extractClaims, checkClaim, check, toMarkdown };
});
