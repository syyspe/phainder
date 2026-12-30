import { texts, type Language } from './texts.ts'
import { useNow } from './useNow.ts'

const weekInMs = 7 * 24 * 60 * 60 * 1000

type Props = { fetchedAt: string; language: Language }

export function OldDataNotice({ fetchedAt, language }: Props) {
  const age = useNow().getTime() - Date.parse(fetchedAt)
  if (age <= weekInMs) return null

  return <p className="mb-4 rounded-xl bg-notice px-6 py-4">{texts[language].oldData}</p>
}
