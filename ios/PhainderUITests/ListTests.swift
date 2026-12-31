import XCTest

final class ListTests: XCTestCase {
    @MainActor
    func testListInFinnish() {
        let app = Scenario(language: "fi").launch()
        keepScreenshot("list-fi", of: app, showing: app.staticTexts["Esimerkkiapteekki"])

        XCTAssertTrue(app.staticTexts["Lähimmät apteekit"].exists)
        XCTAssertTrue(app.staticTexts["350\u{00A0}m"].exists)
        XCTAssertTrue(app.staticTexts["Mannerheimintie 1, 00100 Helsinki"].exists)
        XCTAssertTrue(app.staticTexts["1,2\u{00A0}km"].exists)
        XCTAssertTrue(app.staticTexts["Apteekki"].exists, "A pharmacy without a name")
    }

    @MainActor
    func testListInSwedish() {
        let app = Scenario(language: "sv").launch()
        keepScreenshot("list-sv", of: app, showing: app.staticTexts["Esimerkkiapteekki"])

        XCTAssertTrue(app.staticTexts["Närmaste apotek"].exists)
        XCTAssertTrue(app.staticTexts["1,2\u{00A0}km"].exists)
        XCTAssertTrue(app.staticTexts["Apotek"].exists, "A pharmacy without a name")
    }

    @MainActor
    func testListInEnglish() {
        let app = Scenario(language: "en").launch()
        keepScreenshot("list-en", of: app, showing: app.staticTexts["Esimerkkiapteekki"])

        XCTAssertTrue(app.staticTexts["Nearest pharmacies"].exists)
        XCTAssertTrue(app.staticTexts["1.2\u{00A0}km"].exists)
        XCTAssertTrue(app.staticTexts["Pharmacy"].exists, "A pharmacy without a name")
        XCTAssertTrue(app.staticTexts["Apteekki 10"].exists, "The tenth pharmacy")
        XCTAssertFalse(app.staticTexts["Apteekki 11"].exists, "The eleventh pharmacy")
    }

    @MainActor
    func testListFooter() {
        let app = Scenario(fetchedAt: Scenario.noon, now: Scenario.noon).launch()
        XCTAssertTrue(app.staticTexts["Esimerkkiapteekki"].waitForExistence(timeout: 10))
        for _ in 1...3 {
            app.swipeUp(velocity: .fast)
        }
        let link = app.descendants(matching: .any)["openStreetMap"].firstMatch
        keepScreenshot("list-footer", of: app, showing: link)

        XCTAssertTrue(app.staticTexts["Distances are in a straight line."].exists)
        XCTAssertTrue(app.staticTexts["Data fetched December 30, 2026"].exists)
        XCTAssertTrue(link.isHittable)
        XCTAssertGreaterThanOrEqual(link.frame.height.rounded(), 44)
    }

    @MainActor
    func testListWithLargeText() {
        let largest = ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        let app = Scenario(language: "fi", arguments: largest).launch()
        let distance = app.staticTexts["350\u{00A0}m"]
        keepScreenshot("list-large-text-top", of: app, showing: app.switches["onlyOpen"].firstMatch)
        for _ in 1...5 where !distance.isHittable {
            app.swipeUp(velocity: .slow)
        }
        keepScreenshot("list-large-text", of: app, showing: distance)

        XCTAssertTrue(distance.isHittable)
        XCTAssertLessThanOrEqual(distance.frame.maxX, app.frame.maxX)
    }
}
