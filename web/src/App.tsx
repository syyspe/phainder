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
    <main>
      <h1>{texts[language].heading}</h1>
      {location && file ? (
        <PharmacyList pharmacies={file.pharmacies} location={location} language={language} />
      ) : (
        <p>{texts[language].loading}</p>
      )}
    </main>
  )
}

export default App
