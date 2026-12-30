import Foundation
import Testing
@testable import Phainder

struct VersionTextTests {
    // The tests run inside the app, so the main bundle is the app's.
    @Test("says the app's version")
    func saysVersion() {
        #expect(versionText(in: .main) == "Version 0.1.0")
    }
}
