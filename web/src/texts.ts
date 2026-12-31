const languages = ['fi', 'sv', 'en'] as const

export type Language = (typeof languages)[number]

type Texts = {
  heading: string
  loading: string
  noName: string
  open: string
  closed: string
  closedToday: string
  unknown: string
  hoursToday: (hours: string) => string
  directions: string
  call: string
  onlyOpen: string
  leftOut: (count: number) => string
  noneOpen: string
  locationNotFound: string
  locationRefused: string
  locationRefusedIos: string
  locationRefusedMac: string
  fileFailed: string
  retry: string
  holidays: string
  oldData: string
  straightLine: string
  fetched: (date: string) => string
}

const en: Texts = {
  heading: 'Nearest pharmacies',
  loading: 'Finding the nearest pharmacies…',
  noName: 'Pharmacy',
  open: 'Open now',
  closed: 'Closed now',
  closedToday: 'Closed all day today',
  unknown: 'Hours unknown',
  hoursToday: (hours) => `Today ${hours}`,
  directions: 'Directions',
  call: 'Call',
  onlyOpen: 'Open now only',
  leftOut: (count) =>
    `Left out of the 10 nearest because their hours are unknown: ${count}`,
  noneOpen: 'No pharmacy with known hours is open now.',
  locationNotFound:
    "Your location couldn't be found. Check that location is on in your device's settings, and try again.",
  locationRefused:
    "Phainder isn't allowed to use your location, which it needs to find the nearest pharmacies. Allow it in both your browser's and your device's settings.",
  locationRefusedIos:
    "Phainder isn't allowed to use your location, which it needs to find the nearest pharmacies. Allow it in Settings → Privacy & Security → Location Services. Check that Location Services is on, and that Safari Websites, or the browser you use, isn't set to Never.",
  locationRefusedMac:
    "Phainder isn't allowed to use your location, which it needs to find the nearest pharmacies. Allow it in System Settings → Privacy & Security → Location Services. Check that Location Services is on, and that the browser you use is on in the list. Allow it in your browser's settings too.",
  fileFailed:
    "The list of pharmacies couldn't be loaded. Check your internet connection and try again.",
  retry: 'Try again',
  holidays: 'Hours on public holidays may differ.',
  oldData: 'This data is more than a week old, so the hours may be out of date.',
  straightLine: 'Distances are in a straight line.',
  fetched: (date) => `Data fetched ${date}`,
}

const fi: Texts = {
  heading: 'Lähimmät apteekit',
  loading: 'Haetaan lähimpiä apteekkeja…',
  noName: 'Apteekki',
  open: 'Avoinna nyt',
  closed: 'Nyt suljettu',
  closedToday: 'Tänään suljettu koko päivän',
  unknown: 'Aukioloajat eivät tiedossa',
  hoursToday: (hours) => `Tänään ${hours}`,
  directions: 'Reittiohjeet',
  call: 'Soita',
  onlyOpen: 'Vain nyt avoinna olevat',
  leftOut: (count) =>
    `10 lähimmästä jätetty pois, koska aukioloajat eivät ole tiedossa: ${count}`,
  noneOpen: 'Yksikään apteekki, jonka aukioloajat tiedetään, ei ole nyt avoinna.',
  locationNotFound:
    'Sijaintiasi ei löytynyt. Tarkista, että sijainti on käytössä laitteen asetuksissa, ja yritä uudelleen.',
  locationRefused:
    'Phainder ei saa käyttää sijaintiasi, jota se tarvitsee lähimpien apteekkien löytämiseen. Salli sijainti sekä selaimen että laitteen asetuksista.',
  locationRefusedIos:
    'Phainder ei saa käyttää sijaintiasi, jota se tarvitsee lähimpien apteekkien löytämiseen. Salli sijainti kohdassa Asetukset → Tietosuoja ja suojaus → Sijaintipalvelut. Tarkista, että Sijaintipalvelut on käytössä ja että kohdan Safarin sivustot tai käyttämäsi selaimen asetuksena ei ole Ei koskaan.',
  locationRefusedMac:
    'Phainder ei saa käyttää sijaintiasi, jota se tarvitsee lähimpien apteekkien löytämiseen. Salli sijainti kohdassa Järjestelmäasetukset → Tietosuoja ja suojaus → Sijaintipalvelut. Tarkista, että Sijaintipalvelut on käytössä ja että käyttämäsi selain on luettelossa päällä. Salli sijainti myös selaimen asetuksista.',
  fileFailed: 'Apteekkien luetteloa ei voitu ladata. Tarkista verkkoyhteys ja yritä uudelleen.',
  retry: 'Yritä uudelleen',
  holidays: 'Aukioloajat voivat poiketa pyhäpäivinä.',
  oldData: 'Tiedot ovat yli viikon vanhoja, joten aukioloajat voivat olla vanhentuneita.',
  straightLine: 'Etäisyydet on mitattu linnuntietä.',
  fetched: (date) => `Tiedot haettu ${date}`,
}

const sv: Texts = {
  heading: 'Närmaste apotek',
  loading: 'Söker närmaste apotek…',
  noName: 'Apotek',
  open: 'Öppet nu',
  closed: 'Stängt nu',
  closedToday: 'Stängt hela dagen i dag',
  unknown: 'Öppettiderna är okända',
  hoursToday: (hours) => `I dag ${hours}`,
  directions: 'Vägbeskrivning',
  call: 'Ring',
  onlyOpen: 'Bara de som är öppna nu',
  leftOut: (count) =>
    `Utelämnade bland de 10 närmaste eftersom öppettiderna är okända: ${count}`,
  noneOpen: 'Inget apotek med kända öppettider är öppet nu.',
  locationNotFound:
    'Din plats kunde inte hittas. Kontrollera att platstjänster är på i enhetens inställningar och försök igen.',
  locationRefused:
    'Phainder får inte använda din plats, som behövs för att hitta de närmaste apoteken. Tillåt platsen i både webbläsarens och enhetens inställningar.',
  locationRefusedIos:
    'Phainder får inte använda din plats, som behövs för att hitta de närmaste apoteken. Tillåt platsen i Inställningar → Integritet och säkerhet → Platstjänster. Kontrollera att Platstjänster är på och att Safari-webbplatser, eller webbläsaren du använder, inte är inställd på Aldrig.',
  locationRefusedMac:
    'Phainder får inte använda din plats, som behövs för att hitta de närmaste apoteken. Tillåt platsen i Systeminställningar → Integritet och säkerhet → Platstjänster. Kontrollera att Platstjänster är på och att webbläsaren du använder är på i listan. Tillåt platsen även i webbläsarens inställningar.',
  fileFailed:
    'Listan över apotek kunde inte laddas. Kontrollera internetanslutningen och försök igen.',
  retry: 'Försök igen',
  holidays: 'Öppettiderna kan avvika på helgdagar.',
  oldData: 'Uppgifterna är över en vecka gamla, så öppettiderna kan vara inaktuella.',
  straightLine: 'Avstånden är fågelvägen.',
  fetched: (date) => `Uppgifterna hämtade ${date}`,
}

export const texts: Record<Language, Texts> = { fi, sv, en }

/** Takes a language tag, such as "sv-FI". */
export function startingLanguage(browserLanguage: string): Language {
  const code = browserLanguage.split('-')[0]
  return languages.find((language) => language === code) ?? 'en'
}
