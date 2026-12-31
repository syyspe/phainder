import SwiftUI

/// Directions to a pharmacy, and a call to it if its number is known. The links have the tint colour.
struct PharmacyLinks: View {
    @Environment(\.dynamicTypeSize) private var textSize
    let pharmacy: Pharmacy
    /// VoiceOver says it after each link's own text.
    let name: Text

    var body: some View {
        layout {
            link("directions", to: directionsURL(to: pharmacy))
            if let phone = pharmacy.phone {
                link("call", to: callURL(for: phone))
            }
        }
    }

    private func link(_ text: LocalizedStringKey, to url: URL) -> some View {
        Link(destination: url) {
            Text(text)
                .font(.overpass(.semiBold, size: 16))
                .underline()
                .lineLimit(1)
                .minimumScaleFactor(0.5)
                .foregroundStyle(.tint)
                .frame(minWidth: 44, minHeight: 44, alignment: .leading)
                .contentShape(.rect)
        }
        .accessibilityLabel(Text("\(Text(text)), \(name)"))
    }

    /// At the largest text sizes the links don't fit side by side.
    private var layout: AnyLayout {
        if textSize.isAccessibilitySize {
            AnyLayout(VStackLayout(alignment: .leading, spacing: 4))
        } else {
            AnyLayout(HStackLayout(spacing: 24))
        }
    }
}
