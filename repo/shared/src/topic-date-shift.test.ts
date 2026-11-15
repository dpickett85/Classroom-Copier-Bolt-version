/**
 * Tests for topic date-shift detection — including the two regression cases
 * behind the "dates not adjusted" report:
 *
 * 1. PAGINATION — the scan used to read only the first page of topics, so
 *    dated topics past page one were never checked. Covered in
 *    preflight-engine.test.ts; this file pins the shift math itself.
 * 2. PROXIMITY — a same-season date from LAST school year ("Sep 8-12" copied
 *    in November) is representable in both years, and the old proximity
 *    heuristic picked the closer (current) year, so it was never flagged.
 *    The known-school-year-start hint resolves that.
 */
import { describe, expect, it } from 'vitest'
import {
  findTopicsWithStaleDates,
  findDateRanges,
  currentSchoolYear,
} from './topic-date-shift.js'

describe('currentSchoolYear', () => {
  it('treats Aug–Dec as the school year that started this calendar year', () => {
    expect(currentSchoolYear(new Date(2026, 10, 15))).toEqual({ startYear: 2026, endYear: 2027 })
  })

  it('treats Jan–Jul as the school year that started the previous calendar year', () => {
    expect(currentSchoolYear(new Date(2026, 4, 3))).toEqual({ startYear: 2025, endYear: 2026 })
  })
})

describe('findDateRanges', () => {
  it('parses "Sep 8-12" and "September 8 - 12" identically', () => {
    const short = findDateRanges('Sep 8-12')
    const long = findDateRanges('September 8 - 12')
    expect(short).toHaveLength(1)
    expect(long).toHaveLength(1)
    expect(short[0]!.start).toEqual({ month: 8, day: 8 })
    expect(short[0]!.end).toEqual({ month: 8, day: 12 })
    expect(long[0]!.start).toEqual(short[0]!.start)
    expect(long[0]!.end).toEqual(short[0]!.end)
  })

  it('parses a cross-month range "May 28 - Jun 1"', () => {
    const ranges = findDateRanges('May 28 - Jun 1')
    expect(ranges).toHaveLength(1)
    expect(ranges[0]!.start).toEqual({ month: 4, day: 28 })
    expect(ranges[0]!.end).toEqual({ month: 5, day: 1 })
  })

  it('finds nothing in a topic without dates', () => {
    expect(findDateRanges('Unit 3: Fractions')).toEqual([])
  })
})

describe('findTopicsWithStaleDates — proximity path (no hint)', () => {
  // Copying in late September 2026, school year 2026-27. A LAST May is closer
  // to today than the NEXT May, so proximity resolves the spring date to one
  // year behind — the one case the heuristic handles unambiguously.
  const now = new Date(2026, 8, 20)

  it('shifts a spring date from last school year by one year', () => {
    const updates = findTopicsWithStaleDates([{ id: 't1', name: 'May 11-15' }], now)
    expect(updates).toHaveLength(1)
    expect(updates[0]!.updatedTopicName).toBe('May 10-May 14')
    expect(updates[0]!.shifts).toEqual([{ original: 'May 11-15', updated: 'May 10-May 14' }])
  })

  it('does NOT flag a topic whose dates belong to the current school year', () => {
    // Nov 3-7, 2026 is current when now is Nov 15, 2026.
    expect(findTopicsWithStaleDates([{ id: 't1', name: 'Nov. 3-7' }], new Date(2026, 10, 15))).toEqual([])
  })
})

describe('findTopicsWithStaleDates — known-school-year path (the fix)', () => {
  // Copying in November 2026 (school year 2026-27) from a course whose posts
  // were all created in the 2025-26 school year.
  const now = new Date(2026, 10, 15)

  it('flags a same-season fall date from last school year that proximity missed', () => {
    const updates = findTopicsWithStaleDates([{ id: 't1', name: 'Sep 8-12' }], now, 2025)
    expect(updates).toHaveLength(1)
    expect(updates[0]!.sourceTopicName).toBe('Sep 8-12')
    // 364 days forward from Sep 8, 2025 = Sep 7, 2026.
    expect(updates[0]!.updatedTopicName).toBe('Sep. 7-Sep. 11')
  })

  it('flags a fall date from two school years ago with a two-year shift', () => {
    const updates = findTopicsWithStaleDates([{ id: 't1', name: 'Oct 26-30' }], now, 2024)
    expect(updates).toHaveLength(1)
    // 364*2 days forward from Oct 26, 2024 = Oct 24, 2026 (leap year in between).
    expect(updates[0]!.updatedTopicName).toBe('Oct. 24-Oct. 28')
  })

  it('does NOT flag dated topics in a course from the CURRENT school year', () => {
    expect(findTopicsWithStaleDates([{ id: 't1', name: 'Sep 8-12' }], now, 2026)).toEqual([])
  })

  it('does not reformat undated topics even with the hint', () => {
    expect(findTopicsWithStaleDates([{ id: 't1', name: 'Unit 3: Fractions' }], now, 2024)).toEqual([])
  })

  it('shifts every date in a multi-range topic name by the same gap', () => {
    const updates = findTopicsWithStaleDates([{ id: 't1', name: 'Sep 8-12 / Nov 3-7' }], now, 2025)
    expect(updates).toHaveLength(1)
    expect(updates[0]!.shifts).toEqual([
      { original: 'Sep 8-12', updated: 'Sep. 7-Sep. 11' },
      { original: 'Nov 3-7', updated: 'Nov. 2-Nov. 6' },
    ])
  })
})
