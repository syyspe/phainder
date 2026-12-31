import XCTest

final class StatusTests: XCTestCase {
    private let halfMinuteBeforeClosing = Scenario(
        now: Scenario.fourInTheAfternoon.addingTimeInterval(-30),
        hours: [1: Scenario.openOnWednesday("09:00–16:00")]
    )
    private let openLabel = "Open now Today 09:00–16:00"
    private let closedLabel = "Closed now Today 09:00–16:00"

    @MainActor
    func testStatusInFinnish() {
        checkStatus(language: "fi", texts: [
            "Avoinna nyt Tänään 09:00–18:00",
            "Nyt suljettu Tänään 09:00–11:30, 12:30–17:00",
            "Tänään suljettu koko päivän",
            "Aukioloajat eivät tiedossa",
            "Aukioloajat voivat poiketa pyhäpäivinä."
        ])
    }

    @MainActor
    func testStatusInSwedish() {
        checkStatus(language: "sv", texts: [
            "Öppet nu I dag 09:00–18:00",
            "Stängt nu I dag 09:00–11:30, 12:30–17:00",
            "Stängt hela dagen i dag",
            "Öppettiderna är okända",
            "Öppettiderna kan avvika på helgdagar."
        ])
    }

    @MainActor
    func testStatusInEnglish() {
        checkStatus(language: "en", texts: [
            "Open now Today 09:00–18:00",
            "Closed now Today 09:00–11:30, 12:30–17:00",
            "Closed all day today",
            "Hours unknown",
            "Hours on public holidays may differ."
        ])
    }

    @MainActor
    func testStatusChangesAtClosing() {
        let app = halfMinuteBeforeClosing.launch()
        keepScreenshot("status-before-closing", of: app, showing: app.staticTexts[openLabel])
        XCTAssertTrue(app.staticTexts[openLabel].exists)

        let hasClosed = app.staticTexts[closedLabel].waitForExistence(timeout: 40)
        keepScreenshot("status-after-closing", of: app, showing: app.staticTexts[closedLabel])
        XCTAssertTrue(hasClosed)
    }

    @MainActor
    func testStatusOnReturn() {
        let app = halfMinuteBeforeClosing.launch()
        XCTAssertTrue(app.staticTexts[openLabel].waitForExistence(timeout: 10))

        XCUIDevice.shared.press(.home)
        Thread.sleep(forTimeInterval: 35)
        app.activate()

        let hasClosed = app.staticTexts[closedLabel].waitForExistence(timeout: 5)
        keepScreenshot("status-returned", of: app, showing: app.staticTexts[closedLabel])
        XCTAssertTrue(hasClosed)
    }

    /// Open, in a lunch break, closed all day and unknown, in this order.
    @MainActor
    private func checkStatus(language: String, texts: [String]) {
        let hours = [
            1: Scenario.openOnWednesday("09:00–18:00"),
            2: Scenario.openOnWednesday("09:00–11:30", "12:30–17:00"),
            3: Scenario.openOnWednesday()
        ]
        let app = Scenario(language: language, now: Scenario.noon, hours: hours).launch()
        keepScreenshot("status-\(language)", of: app, showing: app.staticTexts[texts[0]])

        for text in texts {
            XCTAssertTrue(app.staticTexts[text].firstMatch.exists, text)
        }
    }
}
