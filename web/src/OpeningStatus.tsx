import { statusAt, type FinnishTime, type TimeRange, type Week } from './openingHours.ts'
import { texts, type Language } from './texts.ts'

type Props = { hours: Week | null; now: FinnishTime; language: Language }

export function OpeningStatus({ hours, now, language }: Props) {
  const text = texts[language]
  if (hours === null) return <p>{text.unknown}</p>

  const today = hours[now.day]
  if (today.length === 0) return <p>{text.closedToday}</p>

  const isOpen = statusAt(hours, now) === 'open'
  return (
    <p>
      <strong className={isOpen ? 'text-(--open-color)' : undefined}>
        {isOpen ? text.open : text.closed}
      </strong>{' '}
      <span className="tabular-nums">{text.hoursToday(today.map(rangeText).join(', '))}</span>
    </p>
  )
}

function rangeText({ opens, closes }: TimeRange): string {
  return `${opens}–${closes}`
}
