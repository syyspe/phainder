import { useEffect, useState } from 'react'

type State<T> =
  | { status: 'loading' }
  | { status: 'failed'; error: Error }
  | { status: 'ready'; value: T }

export type Loaded<T> = { state: State<T>; retry: () => void }

/** The only place that catches errors: it logs each failure once, and the page chooses a message. */
export function useLoaded<T>(load: () => Promise<T>): Loaded<T> {
  const [state, setState] = useState<State<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    load().then(
      (value) => setState({ status: 'ready', value }),
      (error) => {
        console.error('Loading failed', error)
        setState({ status: 'failed', error })
      },
    )
  }, [load, attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt(attempt + 1)
  }

  return { state, retry }
}
