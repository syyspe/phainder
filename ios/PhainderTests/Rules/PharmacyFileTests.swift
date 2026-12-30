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
                "hours": null, "newField": 1
              }]
            }
            """)

        let address = Address(street: "Esimerkkikatu 1", postcode: "00100", city: "Helsinki")
        let pharmacy = Pharmacy(id: "node/1", lat: 60.17, lon: 24.94, name: "Esimerkkiapteekki", address: address)
        #expect(file.pharmacies == [pharmacy])
        #expect(abs(file.fetchedAt.timeIntervalSince1970 - 1_798_601_021.25) < 0.001)
    }

    @Test("reads a pharmacy with only the required fields")
    func readsRequiredFields() throws {
        let file = try parse("""
            {"fetchedAt":"2026-12-30T03:23:41.000Z","pharmacies":[{"id":"way/2","lat":60,"lon":25,"hours":null}]}
            """)

        #expect(file.pharmacies == [Pharmacy(id: "way/2", lat: 60, lon: 25, name: nil, address: nil)])
    }

    @Test("rejects a file it can't read", arguments: [
        "<html></html>",
        "null",
        #"{"fetchedAt":"2026-12-30T03:23:41.000Z"}"#,
        #"{"fetchedAt":"2026-12-30T03:23:41.000Z","pharmacies":"none"}"#,
        #"{"fetchedAt":"yesterday","pharmacies":[]}"#
    ])
    func rejectsUnreadable(json: String) {
        #expect(throws: (any Error).self) { try parse(json) }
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
