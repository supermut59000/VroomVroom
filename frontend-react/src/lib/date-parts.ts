/** Logique pure du champ de date (voir components/ui/date-select.tsx).
 *  Séparée du composant pour le fast-refresh et testable sans rendu. */

export const MOIS_FR = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
]

export interface DateParts {
  y: number
  m: number
  d: number
}

export function parseDate(s: string | null | undefined): DateParts | null {
  if (!s) return null
  const p = s.split('-').map(Number)
  if (p.length !== 3 || p.some(Number.isNaN)) return null
  return { y: p[0], m: p[1], d: p[2] }
}

export function formatDate(p: DateParts): string {
  return `${String(p.y).padStart(4, '0')}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`
}

export function daysInMonth(y: number, m: number): number {
  return new Date(y, m, 0).getDate()
}

function range(lo: number, hi: number): number[] {
  const out: number[] = []
  for (let i = lo; i <= hi; i++) out.push(i)
  return out
}

/** Borne basse par défaut : 1980 (ne jamais ramener une date ancienne dans la borne —
 *  un plein de 2014 modifié doit rester un plein de 2014). Borne haute : l'année suivante. */
export function dateBounds(min?: string, max?: string) {
  const now = new Date()
  return {
    lo: parseDate(min) ?? { y: 1980, m: 1, d: 1 },
    hi: parseDate(max) ?? { y: now.getFullYear() + 1, m: 12, d: 31 },
  }
}

export function monthsForYear(y: number, lo: DateParts, hi: DateParts): number[] {
  return range(y === lo.y ? lo.m : 1, y === hi.y ? hi.m : 12)
}

export function daysForMonth(y: number, m: number, lo: DateParts, hi: DateParts): number[] {
  const first = y === lo.y && m === lo.m ? lo.d : 1
  const last = y === hi.y && m === hi.m ? hi.d : daysInMonth(y, m)
  return range(first, last)
}

/** Rend la date valide dans les bornes après un changement de pièce. */
export function clampDate(p: DateParts, lo: DateParts, hi: DateParts): DateParts {
  const years = range(lo.y, hi.y)
  const y = Math.min(Math.max(p.y, years[0]), years.at(-1)!)
  const months = monthsForYear(y, lo, hi)
  const m = Math.min(Math.max(p.m, months[0]), months.at(-1)!)
  const days = daysForMonth(y, m, lo, hi)
  const d = Math.min(Math.max(p.d, days[0]), days.at(-1)!)
  return { y, m, d }
}
