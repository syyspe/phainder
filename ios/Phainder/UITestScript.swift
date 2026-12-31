#if DEBUG
import CoreLocation

/// Lets a UI test decide what the app loads. Each variable has one outcome per attempt,
/// separated by commas, and the last one repeats. Without a variable the source is real.
///
/// - `UITEST_LOCATIONS`: `refused`, `notFound`, `60.17 24.94` or `approximate 60.17 24.94`
/// - `UITEST_FILES`: `failed`, or `ok` for the file in `UITEST_FILE_JSON`
/// - `UITEST_NOW`: the time when the app starts, in seconds since 1970. It then runs as usual.
@MainActor
func uiTestSources(environment: [String: String]) -> Sources {
    var sources = Sources()
    if let outcomes = environment["UITEST_LOCATIONS"] {
        let script = Script(outcomes)
        sources.location = { try location(from: script.next()) }
    }
    if let outcomes = environment["UITEST_FILES"] {
        let script = Script(outcomes)
        let json = environment["UITEST_FILE_JSON"] ?? ""
        sources.file = { try await file(from: script.next(), json: json) }
    }
    if let start = environment["UITEST_NOW"] {
        let offset = Double(start)! - Date.now.timeIntervalSince1970
        sources.clock = { .now.addingTimeInterval(offset) }
    }
    return sources
}

@MainActor
private final class Script {
    private var outcomes: [String]

    init(_ outcomes: String) {
        self.outcomes = outcomes.components(separatedBy: ",")
    }

    func next() -> String {
        outcomes.count > 1 ? outcomes.removeFirst() : outcomes[0]
    }
}

private func location(from outcome: String) throws -> UserLocation {
    switch outcome {
    case "refused":
        throw LocationError.refused
    case "notFound":
        throw LocationError.notFound(CLError(.locationUnknown))
    default:
        let numbers = outcome.split(separator: " ").compactMap { Double($0) }
        return UserLocation(
            position: Position(lat: numbers[0], lon: numbers[1]),
            isApproximate: outcome.hasPrefix("approximate")
        )
    }
}

private func file(from outcome: String, json: String) async throws -> PharmacyFile {
    try await fetchPharmacyFile { url in
        if outcome == "failed" { throw URLError(.notConnectedToInternet) }
        return (Data(json.utf8), URLResponse(url: url, mimeType: nil, expectedContentLength: 0, textEncodingName: nil))
    }
}
#endif
