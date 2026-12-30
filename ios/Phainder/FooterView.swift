import SwiftUI

private let copyrightPage = URL(string: "https://www.openstreetmap.org/copyright")!

struct FooterView: View {
    @Environment(\.locale) private var locale
    /// Missing until the file has loaded.
    let fetchedAt: Date?

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text("straightLine")
            if let fetchedAt {
                Text("fetched \(dateText(fetchedAt))")
            }
            Link(destination: copyrightPage) {
                Text(verbatim: "© OpenStreetMap contributors")
                    .underline()
                    .foregroundStyle(Color.ink)
                    .frame(minHeight: 44)
                    .contentShape(.rect)
            }
            .accessibilityIdentifier("openStreetMap")
        }
        .font(.overpass(.regular, size: 14, relativeTo: .footnote))
    }

    /// The date in Finland, as on the web.
    private func dateText(_ date: Date) -> String {
        let finland = TimeZone(identifier: "Europe/Helsinki")!
        return date.formatted(Date.FormatStyle(date: .long, time: .omitted, locale: locale, timeZone: finland))
    }
}
