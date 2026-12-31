import SwiftUI

struct PharmacyList: View {
    @State private var onlyOpen = false
    /// All the pharmacies, nearest first.
    let sorted: [NearbyPharmacy]
    let now: FinnishTime

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("holidays")
            filter
            if onlyOpen && unknownHours > 0 {
                Text("leftOut \(unknownHours)")
                    .padding(.bottom, 12)
            }
            if entries.isEmpty {
                Text("noneOpen")
                    .padding(.bottom, 12)
            }
            ForEach(entries, id: \.pharmacy.id) { entry in
                if entry == entries.first {
                    PharmacySign(entry: entry, now: now)
                } else {
                    PharmacyRow(entry: entry, now: now)
                }
            }
        }
    }

    private var filter: some View {
        Toggle("onlyOpen", isOn: $onlyOpen)
            .toggleStyle(.switch)
            .font(.overpass(.semiBold, size: 16))
            .tint(.sign)
            .accessibilityIdentifier("onlyOpen")
            .frame(minHeight: 44)
            .padding(.vertical, 8)
    }

    private var entries: [NearbyPharmacy] {
        onlyOpen ? pickNearestOpen(sorted, at: now) : pickNearest(sorted)
    }

    private var unknownHours: Int {
        countUnknownHours(sorted)
    }
}
