import Foundation
import Testing
@testable import Phainder

struct PharmacyFileTests {
    private func parse(_ json: String) throws -> PharmacyFile {
        try parsePharmacyFile(Data(json.utf8))
    }

    @Test("reads a full pharmacy, and ignores fields it doesn't know")
    func readsFullPharmacy() throws {
        let file = try parse("""
            {
              "fetchedAt": "2026-12-30T03:23:41.250Z",
              "license": "ODbL-1.0",
              "pharmacies": [{
                "id": "node/1", "lat": 60.17, "lon": 24.94, "name": "Esimerkkiapteekki",
                "address": { "street": "Esimerkkikatu 1", "postcode": "00100", "city": "Helsinki" },
                "phone": "+358 9 123 4567",
                "hours": {
                  "mon": [{ "opens": "09:00", "closes": "12:00" }, { "opens": "13:00", "closes": "24:00" }],
                  "tue": [], "wed": [], "thu": [], "fri": [], "sat": [], "sun": []
                },
                "newField": 1
              }]
            }
            """)

        let address = Address(street: "Esimerkkikatu 1", postcode: "00100", city: "Helsinki")
        let monday = [TimeRange(opens: "09:00", closes: "12:00"), TimeRange(opens: "13:00", closes: "24:00")]
        let hours = Week(mon: monday, tue: [], wed: [], thu: [], fri: [], sat: [], sun: [])
        let pharmacy = Pharmacy(
            id: "node/1", lat: 60.17, lon: 24.94, name: "Esimerkkiapteekki", address: address,
            phone: "+358 9 123 4567", hours: hours
        )
        #expect(file.pharmacies == [pharmacy])
        #expect(abs(file.fetchedAt.timeIntervalSince1970 - 1_798_601_021.25) < 0.001)
    }

    @Test("reads a pharmacy with only the required fields")
    func readsRequiredFields() throws {
        let file = try parse("""
            {"fetchedAt":"2026-12-30T03:23:41.000Z","pharmacies":[{"id":"way/2","lat":60,"lon":25,"hours":null}]}
            """)

        let pharmacy = Pharmacy(id: "way/2", lat: 60, lon: 25, name: nil, address: nil, phone: nil, hours: nil)
        #expect(file.pharmacies == [pharmacy])
    }

    @Test("rejects a file it can't read", arguments: [
        "<html></html>",
        "null",
        #"{"fetchedAt":"2026-12-30T03:23:41.000Z"}"#,
        #"{"fetchedAt":"2026-12-30T03:23:41.000Z","pharmacies":"none"}"#,
        #"{"fetchedAt":"yesterday","pharmacies":[]}"#,
        #"{"fetchedAt":"2026-12-30T03:23:41.000Z","pharmacies":[{"id":"way/2","lat":60,"lon":25,"phone":358}]}"#
    ])
    func rejectsUnreadable(json: String) {
        #expect(throws: (any Error).self) { try parse(json) }
    }

    @Test("rejects hours that lack a day")
    func rejectsMissingDay() {
        let error = #expect(throws: DecodingError.self) {
            try parse("""
                {"fetchedAt":"2026-12-30T03:23:41.000Z","pharmacies":[{"id":"way/2","lat":60,"lon":25,
                 "hours":{"mon":[],"tue":[],"wed":[],"thu":[],"fri":[],"sat":[]}}]}
                """)
        }

        guard case .keyNotFound(let key, _) = error else {
            Issue.record("Expected a missing day, got \(String(describing: error))")
            return
        }
        #expect(key.stringValue == "sun")
    }

    @Test("joins the parts of the address that are known", arguments: [
        (Address(street: "Katu 1", postcode: "00100", city: "Helsinki"), "Katu 1, 00100 Helsinki"),
        (Address(street: nil, postcode: "00100", city: "Helsinki"), "00100 Helsinki"),
        (Address(street: "Katu 1", postcode: nil, city: "Helsinki"), "Katu 1, Helsinki"),
        (Address(street: "Katu 1", postcode: nil, city: nil), "Katu 1")
    ])
    func joinsAddress(address: Address, expected: String) {
        #expect(addressText(address) == expected)
    }

    @Test("is old after seven days, not at seven days")
    func isOldAfterWeek() {
        let fetchedAt = Date(timeIntervalSince1970: 0)
        let week: TimeInterval = 604_800

        #expect(!isOld(fetchedAt: fetchedAt, now: Date(timeIntervalSince1970: week)))
        #expect(isOld(fetchedAt: fetchedAt, now: Date(timeIntervalSince1970: week + 1)))
    }
}
