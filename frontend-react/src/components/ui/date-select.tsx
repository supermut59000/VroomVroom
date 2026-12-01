import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  MOIS_FR,
  clampDate,
  dateBounds,
  daysForMonth,
  formatDate,
  monthsForYear,
  parseDate,
} from '@/lib/date-parts'

/**
 * Champ de date sans contrôle natif : <input type="date"> est delegue par la
 * WebView a une fenetre de date (rendu casse sur Android 16 : calendrier vide,
 * accents hors palette) et <input type="time"> a un cadran d'horloge.
 *
 * Les trois pieces (jour / mois / annee) sont des Select de l'app : couleurs de
 * la palette, mode nuit correct, affichage garanti. L'ISO reste la valeur
 * echangee (meme contrat que l'input type="date" pour react-hook-form et l'API).
 */
interface DateSelectProps {
  /** yyyy-mm-dd ; vide = rien de choisi (les Selects affichent leur placeholder) */
  value: string | null | undefined
  onValueChange: (value: string) => void
  min?: string
  max?: string
  disabled?: boolean
  /** Nom du champ, prefixe les aria-label des trois Select (un dialogue peut en contenir deux) */
  name?: string
}

export function DateSelect({ value, onValueChange, min, max, disabled, name }: DateSelectProps) {
  const piece = (label: string) => (name ? `${name} — ${label}` : label)
  const { lo, hi } = dateBounds(min, max)
  const now = new Date()
  const chosen = parseDate(value)
  const current = chosen ?? { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() }

  const pick = (patch: Partial<typeof current>) =>
    onValueChange(formatDate(clampDate({ ...current, ...patch }, lo, hi)))

  const years: number[] = []
  for (let y = lo.y; y <= hi.y; y++) years.push(y)
  const months = monthsForYear(current.y, lo, hi)
  const days = daysForMonth(current.y, current.m, lo, hi)

  return (
    <div className="grid grid-cols-3 gap-2">
      <Select
        value={chosen ? String(current.d) : ''}
        onValueChange={(v) => pick({ d: Number(v) })}
        disabled={disabled}
      >
        <SelectTrigger aria-label={piece('Jour')} className="h-9">
          <SelectValue placeholder="Jour" />
        </SelectTrigger>
        <SelectContent>
          {days.map((d) => (
            <SelectItem key={d} value={String(d)}>
              {d}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={chosen ? String(current.m) : ''}
        onValueChange={(v) => pick({ m: Number(v) })}
        disabled={disabled}
      >
        <SelectTrigger aria-label={piece('Mois')} className="h-9">
          <SelectValue placeholder="Mois" />
        </SelectTrigger>
        <SelectContent>
          {months.map((m) => (
            <SelectItem key={m} value={String(m)}>
              {MOIS_FR[m - 1]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={chosen ? String(current.y) : ''}
        onValueChange={(v) => pick({ y: Number(v) })}
        disabled={disabled}
      >
        <SelectTrigger aria-label={piece('Année')} className="h-9">
          <SelectValue placeholder="Année" />
        </SelectTrigger>
        <SelectContent>
          {years.map((y) => (
            <SelectItem key={y} value={String(y)}>
              {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
