import { texts, type Language } from './texts.ts'

type Props = { message: string; onRetry: () => void; language: Language }

export function Notice({ message, onRetry, language }: Props) {
  return (
    <div role="alert" className="rounded-xl bg-notice p-6">
      <p>{message}</p>
      <button
        type="button"
        className="mt-4 min-h-11 cursor-pointer rounded-md bg-ink px-5 font-semibold text-white focus-visible:outline-ink"
        onClick={onRetry}
      >
        {texts[language].retry}
      </button>
    </div>
  )
}
