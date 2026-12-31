import XCTest

final class FilterTests: XCTestCase {
    @MainActor
    func testFilterShowsOnlyOpen() {
        var hours = Dictionary(uniqueKeysWithValues: (4...10).map { ($0, Scenario.openOnWednesday()) })
        hours[1] = Scenario.openOnWednesday("09:00–18:00")
        hours[11] = Scenario.openOnWednesday("08:00–20:00")
        let app = Scenario(now: Scenario.noon, hours: hours).launch()
        let filter = app.switches["onlyOpen"].firstMatch
        keepScreenshot("filter-off", of: app, showing: filter)
        XCTAssertEqual(filter.label, "Open now only")
        XCTAssertEqual(filter.value as? String, "0")
        XCTAssertTrue(app.staticTexts["Apteekki 4"].exists)
        XCTAssertFalse(app.staticTexts["Apteekki 11"].exists, "The eleventh pharmacy")

        turnOnFilter(in: app)

        let leftOut = app.staticTexts["Left out of the 10 nearest because their hours are unknown: 2"]
        keepScreenshot("filter-on", of: app, showing: leftOut)
        XCTAssertEqual(filter.value as? String, "1")
        XCTAssertTrue(leftOut.exists)
        XCTAssertTrue(app.staticTexts["Esimerkkiapteekki"].exists)
        XCTAssertTrue(app.staticTexts["Apteekki 11"].exists, "An open one beyond the 10 nearest")
        XCTAssertFalse(app.staticTexts["Apteekki 3"].exists, "One with unknown hours")
        XCTAssertFalse(app.staticTexts["Apteekki 4"].exists, "A closed one")
    }

    /// All the hours are unknown, so none is known to be open.
    @MainActor
    func testFilterWithNoneOpen() {
        let texts = [
            "fi": [
                "Yksikään apteekki, jonka aukioloajat tiedetään, ei ole nyt avoinna.",
                "10 lähimmästä jätetty pois, koska aukioloajat eivät ole tiedossa: 10"
            ],
            "sv": [
                "Inget apotek med kända öppettider är öppet nu.",
                "Utelämnade bland de 10 närmaste eftersom öppettiderna är okända: 10"
            ],
            "en": [
                "No pharmacy with known hours is open now.",
                "Left out of the 10 nearest because their hours are unknown: 10"
            ]
        ]
        for (language, expected) in texts {
            let app = Scenario(language: language, now: Scenario.noon).launch()
            XCTAssertTrue(app.switches["onlyOpen"].firstMatch.waitForExistence(timeout: 10), language)

            turnOnFilter(in: app)

            keepScreenshot("none-open-\(language)", of: app, showing: app.staticTexts[expected[0]])
            for text in expected {
                XCTAssertTrue(app.staticTexts[text].exists, text)
            }
            XCTAssertFalse(app.staticTexts["Esimerkkiapteekki"].exists, language)
        }
    }

    /// Taps the switch itself, at the trailing edge: a tap on its label does nothing.
    @MainActor
    private func turnOnFilter(in app: XCUIApplication) {
        app.switches["onlyOpen"].firstMatch
            .coordinate(withNormalizedOffset: CGVector(dx: 1, dy: 0.5))
            .withOffset(CGVector(dx: -25, dy: 0))
            .tap()
    }
}
