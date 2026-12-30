import XCTest

final class ReturnTests: XCTestCase {
    @MainActor
    func testReturnFromSettingsUpdatesTheList() {
        let app = Scenario(locations: "refused,60.17 24.94").launch()
        let settings = XCUIApplication(bundleIdentifier: "com.apple.Preferences")
        XCTAssertTrue(app.buttons["Open Settings"].waitForExistence(timeout: 10))

        app.buttons["Open Settings"].tap()
        let settingsOpened = settings.wait(for: .runningForeground, timeout: 10)
        keepScreenshot("settings", of: settings, showing: settings.navigationBars.firstMatch)
        XCTAssertTrue(settingsOpened)

        app.activate()
        let nearest = app.staticTexts["Esimerkkiapteekki"]
        keepScreenshot("returned", of: app, showing: nearest)
        XCTAssertTrue(nearest.exists)
    }
}
