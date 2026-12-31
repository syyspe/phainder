import Testing
@testable import Phainder

struct LinksTests {
    @Test("asks for directions to the pharmacy's coordinates")
    func linksToDirections() {
        let pharmacy = Pharmacy(id: "node/1", lat: 60.17, lon: 24.94, name: nil, address: nil, phone: nil, hours: nil)

        let url = directionsURL(to: pharmacy)

        #expect(url.absoluteString == "https://maps.apple.com/directions?destination=60.17,24.94")
    }

    @Test("calls the first number, with only its digits and plus sign", arguments: [
        ("+358 9 123-4567", "tel:+35891234567"),
        ("+358 9 123 4567;+358 9 765 4321", "tel:+35891234567"),
        ("09 123 4567", "tel:091234567")
    ])
    func linksToCall(phone: String, expected: String) {
        #expect(callURL(for: phone).absoluteString == expected)
    }
}
