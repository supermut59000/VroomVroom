import { describe, expect, it } from 'vitest'
import { clampDate, dateBounds, daysForMonth, formatDate, monthsForYear, parseDate } from './date-parts'

describe('date-parts (champ Date sans controle natif)', () => {
  it('round-trip ISO', () => {
    expect(formatDate({ y: 2026, m: 3, d: 7 })).toBe('2026-03-07')
    expect(parseDate('2026-03-07')).toEqual({ y: 2026, m: 3, d: 7 })
    expect(parseDate('')).toBeNull()
    expect(parseDate('2026-13')).toBeNull()
  })

  it('jours du mois, fevrier bissextil inclus', () => {
    const lo = { y: 2000, m: 1, d: 1 }
    const hi = { y: 2100, m: 12, d: 31 }
    expect(daysForMonth(2024, 2, lo, hi).length).toBe(29)
    expect(daysForMonth(2025, 2, lo, hi).length).toBe(28)
    expect(daysForMonth(2026, 12, lo, hi).at(-1)).toBe(31)
  })

  it('clamp au 31 quand le mois en a moins', () => {
    const { lo, hi } = dateBounds('2020-01-01', '2030-12-31')
    expect(clampDate({ y: 2026, m: 4, d: 31 }, lo, hi)).toEqual({ y: 2026, m: 4, d: 30 })
  })

  it("une date ancienne n'est jamais ramenee dans les bornes (pas de perte de donnees)", () => {
    const { lo, hi } = dateBounds()
    expect(clampDate({ y: 2014, m: 6, d: 12 }, lo, hi)).toEqual({ y: 2014, m: 6, d: 12 })
    expect(lo.y).toBeLessThanOrEqual(2014)
    expect(hi.y).toBeGreaterThanOrEqual(new Date().getFullYear())
  })

  it('bornes min/max respectees sur les trois pieces', () => {
    const { lo, hi } = dateBounds('2026-05-10', '2026-07-20')
    expect(monthsForYear(2026, lo, hi)).toEqual([5, 6, 7])
    expect(daysForMonth(2026, 5, lo, hi)[0]).toBe(10)
    expect(daysForMonth(2026, 7, lo, hi).at(-1)).toBe(20)
    expect(clampDate({ y: 2030, m: 1, d: 1 }, lo, hi)).toEqual({ y: 2026, m: 5, d: 10 })
  })
})
