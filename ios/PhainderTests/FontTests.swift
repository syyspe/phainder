import Testing
import UIKit
@testable import Phainder

struct FontTests {
    @Test("the app has the font", arguments: Overpass.allCases)
    func hasFont(font: Overpass) {
        #expect(UIFont(name: font.rawValue, size: 16) != nil)
    }
}
