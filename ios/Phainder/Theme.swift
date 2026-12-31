import SwiftUI

/// The colours of the web app's `index.css`.
extension Color {
    static let sign = Color(red: 0x0B / 255, green: 0x4D / 255, blue: 0xA2 / 255)
    static let page = Color(red: 0xF3 / 255, green: 0xF6 / 255, blue: 0xF9 / 255)
    static let ink = Color(red: 0x1F / 255, green: 0x2A / 255, blue: 0x33 / 255)
    static let open = Color(red: 0x0B / 255, green: 0x6B / 255, blue: 0x35 / 255)
    static let notice = Color(red: 0xFF / 255, green: 0xD2 / 255, blue: 0x3F / 255)
}

/// The font files in `Fonts/`, by their PostScript names.
enum Overpass: String, CaseIterable {
    case regular = "Overpass-Regular"
    case semiBold = "Overpass-SemiBold"
    case bold = "Overpass-Bold"
}

extension Font {
    /// Grows and shrinks with the phone's text size, as `style` does.
    static func overpass(_ font: Overpass, size: CGFloat, relativeTo style: TextStyle = .body) -> Font {
        .custom(font.rawValue, size: size, relativeTo: style)
    }
}
