import Foundation
import Testing

struct TextsTests {
    /// The tests run inside the app, so the main bundle is the app's.
    private func texts(in table: String, language: String) throws -> [String: String] {
        let url = try #require(
            Bundle.main.url(forResource: table, withExtension: "strings", subdirectory: nil, localization: language)
        )
        return try #require(NSDictionary(contentsOf: url) as? [String: String])
    }

    @Test("has every text in the other languages too", arguments: ["fi", "sv"])
    func hasEveryText(language: String) throws {
        let english = try texts(in: "Localizable", language: "en")
        let translated = try texts(in: "Localizable", language: language)

        #expect(!english.isEmpty)
        #expect(Set(translated.keys) == Set(english.keys))
    }

    @Test("says why it asks for the location", arguments: [
        ("en", "Your location is used to find the nearest pharmacies."),
        ("fi", "Sijaintiasi käytetään lähimpien apteekkien löytämiseen."),
        ("sv", "Din plats används för att hitta de närmaste apoteken.")
    ])
    func saysLocationReason(language: String, start: String) throws {
        let reason = try texts(in: "InfoPlist", language: language)["NSLocationWhenInUseUsageDescription"]

        #expect(reason?.hasPrefix(start) == true)
    }
}
