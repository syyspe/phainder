import XCTest

final class StartScreenTests: XCTestCase {
    @MainActor
    func testShowsNameAndVersion() {
        let app = XCUIApplication()
        app.launch()

        let screenshot = XCTAttachment(screenshot: app.screenshot())
        screenshot.name = "start"
        screenshot.lifetime = .keepAlways
        add(screenshot)

        XCTAssertTrue(app.staticTexts["Phainder"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.staticTexts["Version 0.1.0"].waitForExistence(timeout: 5))
    }
}
