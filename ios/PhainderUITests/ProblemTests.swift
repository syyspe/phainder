import XCTest

final class ProblemTests: XCTestCase {
    private let retry = ["fi": "Yritä uudelleen", "sv": "Försök igen", "en": "Try again"]
    private let openSettings = ["fi": "Avaa Asetukset", "sv": "Öppna Inställningar", "en": "Open Settings"]

    @MainActor
    func testProblemRefused() {
        let messages = [
            "fi": "Phainder ei saa käyttää sijaintiasi",
            "sv": "Phainder får inte använda din plats",
            "en": "Phainder isn't allowed to use your location"
        ]
        for (language, message) in messages {
            let app = Scenario(language: language, locations: "refused,60.17 24.94").launch()
            keepScreenshot("refused-\(language)", of: app, showing: app.staticTexts["message"])

            XCTAssertTrue(app.buttons[openSettings[language]!].exists)
            checkMessageAndRetry(app, language: language, message: message)
        }
    }

    @MainActor
    func testProblemNotFound() {
        let messages = [
            "fi": "Sijaintiasi ei löytynyt.",
            "sv": "Din plats kunde inte hittas.",
            "en": "Your location couldn't be found."
        ]
        for (language, message) in messages {
            let app = Scenario(language: language, locations: "notFound,60.17 24.94").launch()
            keepScreenshot("not-found-\(language)", of: app, showing: app.staticTexts["message"])

            XCTAssertFalse(app.buttons[openSettings[language]!].exists)
            checkMessageAndRetry(app, language: language, message: message)
        }
    }

    @MainActor
    func testProblemFileFailed() {
        let messages = [
            "fi": "Apteekkien luetteloa ei voitu ladata.",
            "sv": "Listan över apotek kunde inte laddas.",
            "en": "The list of pharmacies couldn't be loaded."
        ]
        for (language, message) in messages {
            let app = Scenario(language: language, files: "failed,ok").launch()
            keepScreenshot("file-failed-\(language)", of: app, showing: app.staticTexts["message"])

            checkMessageAndRetry(app, language: language, message: message)
        }
    }

    @MainActor
    func testProblemWithBothShowsLocationFirst() {
        let app = Scenario(locations: "notFound", files: "failed").launch()
        let message = app.staticTexts["message"]
        keepScreenshot("both-failed", of: app, showing: message)

        XCTAssertTrue(message.label.hasPrefix("Your location couldn't be found."), message.label)
    }

    @MainActor
    func testProblemOldData() {
        let eightDaysAgo = Date.now.addingTimeInterval(-8 * 24 * 60 * 60)
        let app = Scenario(fetchedAt: eightDaysAgo).launch()
        let warning = app.staticTexts["oldData"]
        keepScreenshot("old-data", of: app, showing: warning)

        XCTAssertEqual(warning.label, "This data is more than a week old, so the hours may be out of date.")
        XCTAssertTrue(app.staticTexts["Esimerkkiapteekki"].exists)
    }

    @MainActor
    func testProblemApproximateLocation() {
        let app = Scenario(locations: "approximate 60.17 24.94").launch()
        let warning = app.staticTexts["approximate"]
        keepScreenshot("approximate", of: app, showing: warning)

        XCTAssertTrue(warning.label.hasPrefix("Phainder only has your approximate location"), warning.label)
        XCTAssertTrue(app.staticTexts["Esimerkkiapteekki"].exists)
    }

    @MainActor
    private func checkMessageAndRetry(_ app: XCUIApplication, language: String, message: String) {
        let label = app.staticTexts["message"].label
        XCTAssertTrue(label.hasPrefix(message), label)

        app.buttons[retry[language]!].tap()
        XCTAssertTrue(app.staticTexts["Esimerkkiapteekki"].waitForExistence(timeout: 10), language)
    }
}
