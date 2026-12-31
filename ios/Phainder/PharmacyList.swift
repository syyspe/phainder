import SwiftUI

struct PharmacyList: View {
    let nearest: [NearbyPharmacy]

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(nearest, id: \.pharmacy.id) { entry in
                if entry == nearest.first {
                    PharmacySign(entry: entry)
                } else {
                    PharmacyRow(entry: entry)
                }
            }
        }
    }
}
