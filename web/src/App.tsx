import { getLocation } from './location.ts'
import { fetchPharmacyFile } from './pharmacyFile.ts'
import { PharmacyList } from './PharmacyList.tsx'
import { texts, type Language } from './texts.ts'
import { useLoaded } from './useLoaded.ts'

const language: Language = 'en'

function App() {
  const location = useLoaded(getLocation)
  const file = useLoaded(fetchPharmacyFile)

  return (
    <main className="mx-auto max-w-160 px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold">{texts[language].heading}</h1>
      {location && file ? (
        <PharmacyList pharmacies={file.pharmacies} location={location} language={language} />
      ) : (
        <p>{texts[language].loading}</p>
      )}
    </main>
  )
}

export default App
