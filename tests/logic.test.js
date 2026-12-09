'use strict';
const test = require('node:test');
const assert = require('node:assert');
const RC = require('../logic.js');

const SOURCE = [
  'On Tuesday the city council approved 40 new electric buses for the northern routes, officials confirmed.',
  'The transport department said the electric buses will cut diesel use by 25 percent in the first year.',
  'The council also discussed a proposal for student concessions, but no decision was announced.'
].join(' ');

test('extracts checkable claims with reasons', () => {
  const claims = RC.extractClaims('The council approved 40 buses. Nice weather today.');
  assert.strictEqual(claims.length, 1);
  assert.ok(claims[0].reasons.includes('contains a number/date'));
});

test('supported claim with matching number', () => {
  const r = RC.check('The city council approved 40 new electric buses for the northern routes.', SOURCE);
  assert.strictEqual(r.results[0].verdict, 'Supported');
  assert.ok(r.results[0].receipt.includes('40 new electric buses'));
});

test('distorted claim: number inflated', () => {
  const r = RC.check('The transport department said the buses will cut diesel use by 60 percent in the first year.', SOURCE);
  assert.strictEqual(r.results[0].verdict, 'Distorted');
  assert.deepStrictEqual(r.results[0].missingNumbers, ['60']);
});

test('not found claim', () => {
  const r = RC.check('Mayor Rao announced free rides for students on all city buses from January.', SOURCE);
  assert.strictEqual(r.results[0].verdict, 'Not found');
});

test('negation flip is distorted', () => {
  const r = RC.check('The council did not approve the new electric buses for the northern routes.',
    'The council approved the new electric buses for the northern routes on Tuesday.');
  assert.strictEqual(r.results[0].verdict, 'Distorted');
});

test('comma numbers normalise', () => {
  const r = RC.check('Membership rose to 12,400 readers this year, the library reported.',
    'Membership rose to 12400 readers this year, the library reported in its annual review.');
  assert.strictEqual(r.results[0].verdict, 'Supported');
});

test('counts and survival rate', () => {
  const claim = [
    'The city council approved 40 new electric buses for the northern routes.',
    'The transport department said the buses will cut diesel use by 60 percent in the first year.',
    'Mayor Rao announced free rides for students on all city buses from January.'
  ].join(' ');
  const r = RC.check(claim, SOURCE);
  assert.strictEqual(r.total, 3);
  assert.deepStrictEqual(r.counts, { Supported: 1, Distorted: 1, 'Not found': 1 });
  assert.strictEqual(r.survivalRate, 33);
});

test('empty input yields zero claims, no crash', () => {
  const r = RC.check('', '');
  assert.strictEqual(r.total, 0);
  assert.strictEqual(r.survivalRate, 0);
});

test('markdown report carries verdicts and receipts', () => {
  const md = RC.toMarkdown(RC.check('The city council approved 40 new electric buses for the northern routes.', SOURCE));
  assert.ok(md.includes('Supported'));
  assert.ok(md.includes('Receipt:'));
});
