import Foundation
import Testing
@testable import Phainder

struct DistanceTests {
    private let english = Locale(identifier: "en")

    @Test("measures the distance between two cities")
    func measuresDistance() {
        let helsinki = Position(lat: 60.1699, lon: 24.9384)
        let tampere = Position(lat: 61.4978, lon: 23.761)

        let kilometers = distanceInMeters(from: helsinki, to: tampere) / 1000

        #expect(kilometers > 159)
        #expect(kilometers < 162)
    }

    @Test("rounds the text by distance")
    func roundsByDistance() {
        #expect(distanceText(347, locale: english) == "350\u{00A0}m")
        #expect(distanceText(1234, locale: english) == "1.2\u{00A0}km")
        #expect(distanceText(12_345, locale: english) == "12\u{00A0}km")
    }

    @Test("shows 995 m as 1 km")
    func changesUnit() {
        #expect(distanceText(994, locale: english) == "990\u{00A0}m")
        #expect(distanceText(995, locale: english) == "1\u{00A0}km")
    }

    @Test("uses a decimal comma in Finnish")
    func usesDecimalComma() {
        #expect(distanceText(1234, locale: Locale(identifier: "fi_FI")) == "1,2\u{00A0}km")
    }
}
