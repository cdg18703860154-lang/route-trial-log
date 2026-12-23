'use strict'

// Parse whole seconds or M:SS with up to two decimal places.
// Use integer hundredths so a time on the threshold is never counted as below it.
function toTicks(value) {
  const match = /^(?:(\d+):([0-5]\d)|(\d+))(?:\.(\d{1,2}))?$/.exec(value.trim())
  if (!match) throw new RangeError('Use seconds or m:ss with up to two decimal places.')
  const seconds = match[3] === undefined ? Number(match[1]) * 60 + Number(match[2]) : Number(match[3])
  const ticks = seconds * 100 + Number((match[4] || '').padEnd(2, '0'))
  if (ticks <= 0 || ticks >= 8640000) throw new RangeError('Enter a positive time under 24 hours.')
  return ticks
}

function summarize(log, target) {
  const limit = toTicks(target)
  const finishes = []
  let restarts = 0
  const attempts = log.split(/[\s,]+/).filter(Boolean)
  for (const [index, value] of attempts.entries()) {
    if (/^(x|dnf)$/i.test(value)) {
      restarts++
    } else {
      try {
        finishes.push(toTicks(value))
      } catch (error) {
        throw new RangeError('Entry ' + (index + 1) + ' is invalid. ' + error.message)
      }
    }
  }
  finishes.sort((a, b) => a - b)
  const n = finishes.length
  const mid = Math.floor(n / 2)
  // Twice the median preserves a half tick for even samples.
  const twiceMedian = n < 3 ? null : finishes[mid] + finishes[Math.floor((n - 1) / 2)]
  return {
    starts: attempts.length,
    finishes: n,
    restarts,
    under: finishes.filter(t => t < limit).length,
    best: finishes[0] ?? null,
    twiceMedian
  }
}

function compare(a, b) {
  const gap = a.twiceMedian === null || b.twiceMedian === null
    ? null
    : (a.twiceMedian - b.twiceMedian) / 200
  const rate = a.starts === 0 || b.starts === 0
    ? null
    : Math.sign(a.under * b.starts - b.under * a.starts)
  return { gap, rate }
}

if (typeof module !== 'undefined') module.exports = { toTicks, summarize, compare }
