import { useEffect, useState } from 'react'
import { isIphoneOrIpad, isMac } from './device.ts'
import type { Position } from './distance.ts'
import { Footer } from './Footer.tsx'
import { LanguageSwitch } from './LanguageSwitch.tsx'
import { getLocation, wasRefused } from './location.ts'
import { Notice } from './Notice.tsx'
import { OldDataNotice } from './OldDataNotice.tsx'
import { fetchPharmacyFile, type PharmacyFile } from './pharmacyFile.ts'
import { PharmacyList } from './PharmacyList.tsx'
import { startingLanguage, texts, type Language } from './texts.ts'
import { useLoaded, type Loaded } from './useLoaded.ts'

function App() {
  const [language, setLanguage] = useState<Language>(
    () => history.state?.language ?? startingLanguage(navigator.language),
  )
  const location = useLoaded(getLocation)
  const file = useLoaded(fetchPharmacyFile)
  const fetchedAt = file.state.status === 'ready' ? file.state.value.fetchedAt : null

  useEffect(() => {
    document.documentElement.lang = language
    document.title = texts[language].heading
  }, [language])

  function chooseLanguage(chosen: Language) {
    // The browser keeps the history entry's state over a reload, but not for a new visit.
    history.replaceState({ language: chosen }, '')
    setLanguage(chosen)
  }

  return (
    <div className="mx-auto max-w-160 px-4 pt-3 pb-6">
      <LanguageSwitch language={language} onChange={chooseLanguage} />
      <main>
        <h1 className="mb-4 text-2xl font-bold">{texts[language].heading}</h1>
        <Content location={location} file={file} language={language} />
      </main>
      <Footer fetchedAt={fetchedAt} language={language} />
    </div>
  )
}

type ContentProps = { location: Loaded<Position>; file: Loaded<PharmacyFile>; language: Language }

function Content({ location, file, language }: ContentProps) {
  const text = texts[language]

  if (location.state.status === 'failed') {
    const { error } = location.state
    // WebKit keeps a refusal until the page is reloaded, so asking again isn't enough.
    const retry = wasRefused(error) ? () => window.location.reload() : location.retry
    return <Notice message={locationMessage(error, language)} onRetry={retry} language={language} />
  }
  if (file.state.status === 'failed') {
    return <Notice message={text.fileFailed} onRetry={file.retry} language={language} />
  }
  if (location.state.status === 'loading' || file.state.status === 'loading') {
    return <p>{text.loading}</p>
  }

  const { fetchedAt, pharmacies } = file.state.value
  return (
    <>
      <OldDataNotice fetchedAt={fetchedAt} language={language} />
      <PharmacyList pharmacies={pharmacies} location={location.state.value} language={language} />
    </>
  )
}

function locationMessage(error: Error, language: Language): string {
  const text = texts[language]
  if (!wasRefused(error)) return text.locationNotFound
  if (isIphoneOrIpad(navigator)) return text.locationRefusedIos
  if (isMac(navigator)) return text.locationRefusedMac
  return text.locationRefused
}

export default App
