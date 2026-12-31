import XCTest

/// What the app is started with. `UITestScript.swift` in the app explains the outcomes.
struct Scenario {
    /// Wednesday 30 December 2026 in Finland.
    static let noon = Date(timeIntervalSince1970: 1_798_624_800)
    static let fourInTheAfternoon = Date(timeIntervalSince1970: 1_798_639_200)

    var language = "en"
    var locations: String? = "60.17 24.94"
    var files = "ok"
    var fetchedAt = Date.now
    /// The time when the app starts, or nil for the real time.
    var now: Date?
    /// The hours as JSON, by the pharmacy's number. The others have unknown hours.
    var hours: [Int: String] = [:]
    /// The phone numbers, by the pharmacy's number. The others have none.
    var phones: [Int: String] = [:]
    var arguments: [String] = []

    @MainActor
    func launch() -> XCUIApplication {
        let regions = ["en": "en_US", "fi": "fi_FI", "sv": "sv_FI"]
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(\(language))", "-AppleLocale", regions[language]!] + arguments
        app.launchEnvironment["UITEST_LOCATIONS"] = locations
        app.launchEnvironment["UITEST_FILES"] = files
        app.launchEnvironment["UITEST_FILE_JSON"] = json
        app.launchEnvironment["UITEST_NOW"] = now.map { String($0.timeIntervalSince1970) }
        app.launch()
        return app
    }

    /// Closed all week, except for these times on Wednesday, such as "09:00–18:00".
    static func openOnWednesday(_ ranges: String...) -> String {
        let times = ranges.map { range in
            let ends = range.components(separatedBy: "–")
            return #"{"opens":"\#(ends[0])","closes":"\#(ends[1])"}"#
        }
        let wednesday = times.joined(separator: ",")
        return #"{"mon":[],"tue":[],"wed":[\#(wednesday)],"thu":[],"fri":[],"sat":[],"sun":[]}"#
    }

    private func hoursJSON(_ number: Int) -> String {
        hours[number] ?? "null"
    }

    private func phoneJSON(_ number: Int) -> String {
        phones[number].map { "\"\($0)\"" } ?? "null"
    }

    /// Eleven pharmacies north of the usual location, the nearest one 350 m away.
    private var json: String {
        let time = fetchedAt.formatted(Date.ISO8601FormatStyle(includingFractionalSeconds: true))
        let farther = (3...11).map { number in
            """
            {"id":"node/\(number)","lat":\(60.17 + Double(number) / 100),"lon":24.94,"name":"Apteekki \(number)",
             "address":{"street":"Esimerkkikatu \(number)","city":"Helsinki"},
             "phone":\(phoneJSON(number)),"hours":\(hoursJSON(number))}
            """
        }
        return """
            {"fetchedAt":"\(time)","pharmacies":[
              \(farther.joined(separator: ",")),
              {"id":"node/2","lat":60.1811,"lon":24.94,"phone":\(phoneJSON(2)),"hours":\(hoursJSON(2))},
              {"id":"node/1","lat":60.17315,"lon":24.94,"name":"Esimerkkiapteekki",
               "address":{"street":"Mannerheimintie 1","postcode":"00100","city":"Helsinki"},
               "phone":\(phoneJSON(1)),"hours":\(hoursJSON(1))}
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
