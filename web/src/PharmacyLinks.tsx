import { isIphoneOrIpad } from './device.ts'
import type { Pharmacy } from './pharmacyFile.ts'
import { texts, type Language } from './texts.ts'

const linkStyle = 'inline-flex min-h-11 min-w-11 items-center font-semibold underline underline-offset-4'

type Props = { pharmacy: Pharmacy; language: Language }

export function PharmacyLinks({ pharmacy, language }: Props) {
  const { lat, lon, phone } = pharmacy
  const text = texts[language]

  return (
    <p className="flex gap-6">
      <a className={linkStyle} href={`${directionsAddress()}${lat},${lon}`}>
        {text.directions}
      </a>
      {phone && (
        <a className={linkStyle} href={`tel:${dialable(phone)}`}>
          {text.call}
        </a>
      )}
    </p>
  )
}

/** The address up to the coordinates. */
function directionsAddress(): string {
  if (isIphoneOrIpad(navigator)) return 'https://maps.apple.com/?daddr='
  return 'https://www.google.com/maps/dir/?api=1&destination='
}

/** OpenStreetMap separates several numbers with ";". Only the first is called. */
function dialable(phone: string): string {
  return phone.split(';')[0].replace(/[^+\d]/g, '')
}
