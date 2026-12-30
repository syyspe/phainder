import { texts, type Language } from './texts.ts'

type Props = { fetchedAt: string | null; language: Language }

/** The date is missing until the file has loaded. */
export function Footer({ fetchedAt, language }: Props) {
  const text = texts[language]

  return (
    <footer className="mt-8 text-sm">
      <p>{text.straightLine}</p>
      {fetchedAt && <p>{text.fetched(dateText(fetchedAt, language))}</p>}
      <a
        className="inline-flex min-h-11 items-center underline underline-offset-4"
        href="https://www.openstreetmap.org/copyright"
      >
        © OpenStreetMap contributors
      </a>
    </footer>
  )
}

function dateText(isoTime: string, language: Language): string {
  const format = new Intl.DateTimeFormat(language, {
    dateStyle: 'long',
    timeZone: 'Europe/Helsinki',
  })
  return format.format(new Date(isoTime))
}
