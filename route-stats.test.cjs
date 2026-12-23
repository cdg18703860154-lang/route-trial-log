const { test } = require('node:test')
const assert = require('node:assert/strict')
const { toTicks, summarize, compare } = require('./route-stats.js')
const log = entries => summarize(entries, '95')

test('plain seconds and minutes give the same centiseconds', () => {
  assert.equal(toTicks('1:32.3'), 9230)
  assert.equal(toTicks(' 92.30 '), 9230)
  assert.equal(toTicks('0.01'), 1)
})

test('invalid times never become restarts or zeroes', () => {
  for (const t of ['0', '-1', '2:60', 'NaN', 'Infinity', '', '0:00', '1.123', '1e3', '86400']) {
    assert.throws(() => toTicks(t), RangeError)
  }
  assert.throws(() => log('11 X invalid 20'), /Entry 3/)
  assert.throws(() => summarize('11 10 20', '0'), RangeError)
})

test('blank cells mean no start, X and DNF count as starts', () => {
  assert.deepEqual(log(' , X, , dnf\n'), {
    starts: 2, finishes: 0, restarts: 2, under: 0, best: null, twiceMedian: null
  })
  assert.equal(log('  ,, ').starts, 0)
})

test('a target is strict and three finishes unlock the median', () => {
  const a = log('94.99 x 1:35')
  assert.equal(a.under, 1)
  assert.equal(a.twiceMedian, null)
  assert.equal(log('100 94.99 1:35').twiceMedian, 19000)
})

test('even samples retain the half tick', () => {
  assert.equal(log('3 1.01 1 0.5').twiceMedian, 201)
})

test('fastest median and most attempts under target can disagree', () => {
  const a = log('92.30 94.20 95.50 93.80 94.60')
  const b = log('90.50 91.10 94.40 X X')
  assert.deepEqual(compare(a, b), { gap: 3.1, rate: 1 })
  assert.deepEqual(compare(b, a), { gap: -3.1, rate: -1 })
  assert.equal(a.under, 4)
  assert.equal(b.under, 3)
  assert.equal(b.best, 9050)
})

test('different sample sizes use proportions and missing logs give no winner', () => {
  assert.equal(compare(log('1 x'), log('1 2 3 x x')).rate, -1)
  assert.deepEqual(compare(log(''), log('X')), { gap: null, rate: null })
  assert.equal(compare(log('1 x'), log('4 7 x x')).rate, 0)
  assert.deepEqual(compare(log('1 2 3'), log('3 2 1')), { gap: 0, rate: 0 })
})
