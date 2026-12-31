import Foundation
import Testing
@testable import Phainder

struct PharmacyDownloadTests {
    private let emptyFile = #"{"fetchedAt":"2026-12-30T03:23:41.000Z","pharmacies":[]}"#

    private func answering(status: Int, body: String) -> Download {
        { url in
            let response = HTTPURLResponse(url: url, statusCode: status, httpVersion: nil, headerFields: nil)!
            return (Data(body.utf8), response)
        }
    }

    @Test("returns the file")
    func returnsFile() async throws {
        let file = try await fetchPharmacyFile(download: answering(status: 200, body: emptyFile))

        #expect(file.pharmacies.isEmpty)
    }

    @Test("rejects an error status")
    func rejectsErrorStatus() async {
        let error = await #expect(throws: PharmacyFileError.self) {
            try await fetchPharmacyFile(download: answering(status: 404, body: emptyFile))
        }

        guard case .badStatus(404) = error else {
            Issue.record("Expected status 404, got \(String(describing: error))")
            return
        }
    }

    @Test("rejects a body it can't read")
    func rejectsUnreadable() async {
        let error = await #expect(throws: PharmacyFileError.self) {
            try await fetchPharmacyFile(download: answering(status: 200, body: "<html></html>"))
        }

        guard case .unreadable(is DecodingError) = error else {
            Issue.record("Expected an unreadable file, got \(String(describing: error))")
            return
        }
    }

    @Test("keeps the cause when the network fails")
    func keepsCause() async {
        let error = await #expect(throws: PharmacyFileError.self) {
            try await fetchPharmacyFile(download: { _ in throw URLError(.notConnectedToInternet) })
        }

        guard case .unreachable(let cause as URLError) = error else {
            Issue.record("Expected no connection, got \(String(describing: error))")
            return
        }
        #expect(cause.code == .notConnectedToInternet)
    }
}
