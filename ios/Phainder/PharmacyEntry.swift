import SwiftUI

/// The nearest pharmacy, as a large blue road sign.
struct PharmacySign: View {
    @Environment(\.locale) private var locale
    let entry: NearbyPharmacy
    let now: FinnishTime

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(verbatim: distanceText(entry.meters, locale: locale))
                .font(.overpass(.bold, size: 60, relativeTo: .largeTitle))
                .lineLimit(1)
                .minimumScaleFactor(0.5)
            PharmacyDetails(
                pharmacy: entry.pharmacy,
                nameFont: .overpass(.bold, size: 24, relativeTo: .title2),
                status: OpeningStatus(hours: entry.pharmacy.hours, now: now, openColor: .white)
            )
        }
        .padding(.horizontal, 24)
        .padding(.vertical, 28)
        .foregroundStyle(.white)
        .tint(.white)
        .background(Color.sign, in: .rect(cornerRadius: 12))
        .overlay {
            RoundedRectangle(cornerRadius: 6)
                .strokeBorder(.white, lineWidth: 2)
                .padding(6)
        }
        .padding(.bottom, 8)
    }
}

/// Any other pharmacy, as a plain row with the distance in a column of its own.
struct PharmacyRow: View {
    @Environment(\.locale) private var locale
    @Environment(\.dynamicTypeSize) private var textSize
    @ScaledMetric(relativeTo: .title3) private var distanceWidth: CGFloat = 80
    let entry: NearbyPharmacy
    let now: FinnishTime

    var body: some View {
        layout {
            Text(verbatim: distanceText(entry.meters, locale: locale))
                .font(.overpass(.bold, size: 20, relativeTo: .title3))
                .frame(width: textSize.isAccessibilitySize ? nil : distanceWidth, alignment: .leading)
            PharmacyDetails(
                pharmacy: entry.pharmacy,
                nameFont: .overpass(.semiBold, size: 20, relativeTo: .title3),
                status: OpeningStatus(hours: entry.pharmacy.hours, now: now, openColor: .open)
            )
        }
        .padding(.vertical, 16)
        .tint(.ink)
        .overlay(alignment: .bottom) {
            Color.ink.opacity(0.15).frame(height: 1)
        }
    }

    /// At the largest text sizes there is no room for two columns.
    private var layout: AnyLayout {
        if textSize.isAccessibilitySize {
            AnyLayout(VStackLayout(alignment: .leading, spacing: 4))
        } else {
            AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: 12))
        }
    }
}

private struct PharmacyDetails: View {
    let pharmacy: Pharmacy
    let nameFont: Font
    let status: OpeningStatus

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            name
                .font(nameFont)
                .accessibilityAddTraits(.isHeader)
            if let address = pharmacy.address {
                Text(verbatim: addressText(address))
            }
            status
            PharmacyLinks(pharmacy: pharmacy, name: name)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var name: Text {
        if let name = pharmacy.name { Text(verbatim: name) } else { Text("noName") }
    }
}
