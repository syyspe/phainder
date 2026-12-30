import type { Position } from './distance.ts'
import { Footer } from './Footer.tsx'
import { getLocation } from './location.ts'
import { Notice } from './Notice.tsx'
import { OldDataNotice } from './OldDataNotice.tsx'
import { fetchPharmacyFile, type PharmacyFile } from './pharmacyFile.ts'
import { PharmacyList } from './PharmacyList.tsx'
import { texts, type Language } from './texts.ts'
import { useLoaded, type Loaded } from './useLoaded.ts'

const language: Language = 'en'

function App() {
  const location = useLoaded(getLocation)
  const file = useLoaded(fetchPharmacyFile)
  const fetchedAt = file.state.status === 'ready' ? file.state.value.fetchedAt : null

  return (
    <div className="mx-auto max-w-160 px-4 py-6">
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
    return <Notice message={text.noLocation} onRetry={location.retry} language={language} />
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

export default App
