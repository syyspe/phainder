import type { Language } from './texts.ts'

const names: { code: Language; name: string }[] = [
  { code: 'fi', name: 'Suomi' },
  { code: 'sv', name: 'Svenska' },
  { code: 'en', name: 'English' },
]

type Props = { language: Language; onChange: (language: Language) => void }

export function LanguageSwitch({ language, onChange }: Props) {
  return (
    <header className="mb-3 flex gap-5">
      {names.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          className="min-h-11 min-w-11 cursor-pointer underline-offset-4 not-aria-pressed:underline aria-pressed:font-bold"
          onClick={() => onChange(code)}
        >
          {name}
        </button>
      ))}
    </header>
  )
}
