import { getLocation } from './location.ts'
import { Notice } from './Notice.tsx'
import { fetchPharmacyFile } from './pharmacyFile.ts'
import { PharmacyList } from './PharmacyList.tsx'
import { texts, type Language } from './texts.ts'
import { useLoaded } from './useLoaded.ts'

const language: Language = 'en'

function App() {
  return (
    <main className="mx-auto max-w-160 px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold">{texts[language].heading}</h1>
      <Content language={language} />
    </main>
  )
}

function Content({ language }: { language: Language }) {
  const location = useLoaded(getLocation)
  const file = useLoaded(fetchPharmacyFile)
  const text = texts[language]

  if (location.state.status === 'failed') {
    return <Notice message={text.noLocation} onRetry={location.retry} language={language} />
  }
  if (file.state.status === 'failed') {
    return <Notice message={text.fileFailed} onRetry={file.retry} language={language} />
  }
  if (location.state.status === 'loading' || file.state.status === 'loading') {
    return <p>{text.loading}</p>
  }
  return (
    <PharmacyList
      pharmacies={file.state.value.pharmacies}
      location={location.state.value}
      language={language}
    />
  )
}

export default App
