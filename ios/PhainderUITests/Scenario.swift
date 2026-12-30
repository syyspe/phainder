import XCTest

/// What the app is started with. `UITestScript.swift` in the app explains the outcomes.
struct Scenario {
    var language = "en"
    var locations: String? = "60.17 24.94"
    var files = "ok"
    var fetchedAt = Date.now
    var arguments: [String] = []

    @MainActor
    func launch() -> XCUIApplication {
        let regions = ["en": "en_US", "fi": "fi_FI", "sv": "sv_FI"]
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(\(language))", "-AppleLocale", regions[language]!] + arguments
        app.launchEnvironment["UITEST_LOCATIONS"] = locations
        app.launchEnvironment["UITEST_FILES"] = files
        app.launchEnvironment["UITEST_FILE_JSON"] = json
        app.launch()
        return app
    }

    /// Eleven pharmacies north of the usual location, the nearest one 350 m away.
    private var json: String {
        let time = fetchedAt.formatted(Date.ISO8601FormatStyle(includingFractionalSeconds: true))
        let farther = (3...11).map { number in
            """
            {"id":"node/\(number)","lat":\(60.17 + Double(number) / 100),"lon":24.94,"name":"Apteekki \(number)",
             "address":{"street":"Esimerkkikatu \(number)","city":"Helsinki"},"hours":null}
            """
        }
        return """
            {"fetchedAt":"\(time)","pharmacies":[
              \(farther.joined(separator: ",")),
              {"id":"node/2","lat":60.1811,"lon":24.94,"hours":null},
              {"id":"node/1","lat":60.17315,"lon":24.94,"name":"Esimerkkiapteekki",
               "address":{"street":"Mannerheimintie 1","postcode":"00100","city":"Helsinki"},"hours":null}
            ]}
            """
    }
}

extension XCTestCase {
    /// Waits for the element first, so that the screenshot shows the finished screen.
    /// The name must be unique among all the UI tests.
    @MainActor
    func keepScreenshot(_ name: String, of app: XCUIApplication, showing element: XCUIElement) {
        _ = element.waitForExistence(timeout: 10)
        let screenshot = XCTAttachment(screenshot: app.screenshot())
        screenshot.name = name
        screenshot.lifetime = .keepAlways
        add(screenshot)
    }
}
