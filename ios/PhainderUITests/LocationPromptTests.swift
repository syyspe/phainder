import CoreLocation
import XCTest

/// The only UI tests that use the real location and the permission prompt of iOS.
final class LocationPromptTests: XCTestCase {
    private let iosPrompts = "com.apple.springboard"

    @MainActor
    func testPromptAllowed() {
        XCUIDevice.shared.location = XCUILocation(location: CLLocation(latitude: 60.17, longitude: 24.94))
        let app = launchWithoutPermission()
        let prompt = XCUIApplication(bundleIdentifier: iosPrompts)
        let reason = "Your location is used to find the nearest pharmacies. It stays on your phone."
        keepScreenshot("location-prompt", of: prompt, showing: prompt.staticTexts[reason])
        XCTAssertTrue(prompt.staticTexts[reason].exists)

        button("Allow While", in: prompt).tap()

        XCTAssertTrue(app.staticTexts["Esimerkkiapteekki"].waitForExistence(timeout: 20))
        XCTAssertTrue(app.staticTexts["350\u{00A0}m"].exists)
    }

    @MainActor
    func testPromptRefused() {
        let app = launchWithoutPermission()
        let prompt = XCUIApplication(bundleIdentifier: iosPrompts)
        XCTAssertTrue(prompt.alerts.firstMatch.waitForExistence(timeout: 10))

        button("Don", in: prompt).tap() // "Don’t Allow"

        keepScreenshot("prompt-refused", of: app, showing: app.staticTexts["message"])
        XCTAssertTrue(app.buttons["Open Settings"].exists)
    }

    @MainActor
    private func launchWithoutPermission() -> XCUIApplication {
        XCUIApplication().resetAuthorizationStatus(for: .location)
        return Scenario(locations: nil).launch()
    }

    @MainActor
    private func button(_ start: String, in prompt: XCUIApplication) -> XCUIElement {
        prompt.alerts.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", start)).firstMatch
    }
}
