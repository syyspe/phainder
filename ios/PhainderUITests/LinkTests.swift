import XCTest

final class LinkTests: XCTestCase {
    private let phones = [1: "+358 9 123 4567;+358 9 765 4321"]

    @MainActor
    func testLinksInFinnish() {
        checkLinks(language: "fi", directions: "Reittiohjeet", call: "Soita", noName: "Apteekki")
    }

    @MainActor
    func testLinksInSwedish() {
        checkLinks(language: "sv", directions: "Vägbeskrivning", call: "Ring", noName: "Apotek")
    }

    @MainActor
    func testLinksInEnglish() {
        checkLinks(language: "en", directions: "Directions", call: "Call", noName: "Pharmacy")
    }

    /// In Swedish, which has the longest word.
    @MainActor
    func testLinksWithLargeText() {
        let largest = ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        let app = Scenario(language: "sv", phones: phones, arguments: largest).launch()
        let directions = link("Vägbeskrivning, Esimerkkiapteekki", in: app)
        let call = link("Ring, Esimerkkiapteekki", in: app)
        XCTAssertTrue(call.waitForExistence(timeout: 10))
        for _ in 1...8 where !call.isHittable {
            app.swipeUp(velocity: .slow)
        }
        keepScreenshot("links-large-text", of: app, showing: call)

        for link in [directions, call] {
            XCTAssertTrue(link.isHittable, link.label)
            XCTAssertGreaterThanOrEqual(link.frame.minX, app.frame.minX, link.label)
            XCTAssertLessThanOrEqual(link.frame.maxX, app.frame.maxX, link.label)
        }
    }

    @MainActor
    func testDirectionsOpenAppleMaps() {
        let app = Scenario().launch()
        let maps = XCUIApplication(bundleIdentifier: "com.apple.Maps")
        let directions = link("Directions, Esimerkkiapteekki", in: app)
        XCTAssertTrue(directions.waitForExistence(timeout: 10))

        directions.tap()

        let mapsOpened = maps.wait(for: .runningForeground, timeout: 30)
        keepScreenshot("directions-in-maps", of: maps, showing: maps.windows.firstMatch)
        XCTAssertTrue(mapsOpened)

        refuseLocation()
        maps.terminate()
    }

    /// Maps asks for the location. Without an answer, the prompt would cover the screens of the next tests.
    @MainActor
    private func refuseLocation() {
        let alert = XCUIApplication(bundleIdentifier: "com.apple.springboard").alerts.firstMatch
        XCTAssertTrue(alert.waitForExistence(timeout: 10))
        alert.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Don")).firstMatch.tap() // "Don’t Allow"
    }

    /// The first pharmacy has two numbers. The second has none, and no name either.
    @MainActor
    private func checkLinks(language: String, directions: String, call: String, noName: String) {
        let app = Scenario(language: language, phones: phones).launch()
        let links = [directions, call].map { link("\($0), Esimerkkiapteekki", in: app) }
        keepScreenshot("links-\(language)", of: app, showing: links[0])

        for link in links {
            XCTAssertTrue(link.exists, language)
            XCTAssertGreaterThanOrEqual(link.frame.width.rounded(), 44, link.label)
            XCTAssertGreaterThanOrEqual(link.frame.height.rounded(), 44, link.label)
        }
        XCTAssertTrue(link("\(directions), \(noName)", in: app).exists)
        XCTAssertFalse(link("\(call), \(noName)", in: app).exists)
    }

    /// A SwiftUI `Link` isn't always a `link` to XCUITest.
    @MainActor
    private func link(_ label: String, in app: XCUIApplication) -> XCUIElement {
        app.descendants(matching: .any)[label].firstMatch
    }
}
