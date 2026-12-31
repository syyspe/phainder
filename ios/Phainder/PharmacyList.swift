import SwiftUI

struct PharmacyList: View {
    let nearest: [NearbyPharmacy]
    let now: FinnishTime

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("holidays")
                .padding(.bottom, 16)
            ForEach(nearest, id: \.pharmacy.id) { entry in
                if entry == nearest.first {
                    PharmacySign(entry: entry, now: now)
                } else {
                    PharmacyRow(entry: entry, now: now)
                }
            }
        }
    }
}
