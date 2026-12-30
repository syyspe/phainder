import { useEffect, useState } from 'react'

/** The loaded value, or null until it is ready. */
export function useLoaded<T>(load: () => Promise<T>): T | null {
  const [value, setValue] = useState<T | null>(null)

  useEffect(() => {
    load().then(setValue)
  }, [load])

  return value
}
