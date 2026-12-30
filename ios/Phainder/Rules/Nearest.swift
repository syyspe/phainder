struct NearbyPharmacy: Equatable {
    let pharmacy: Pharmacy
    let meters: Double
}

private let entriesShown = 10

/// The closest pharmacies, nearest first.
func pickNearest(_ pharmacies: [Pharmacy], from user: Position) -> [NearbyPharmacy] {
    let sorted = pharmacies
        .map { pharmacy in
            let position = Position(lat: pharmacy.lat, lon: pharmacy.lon)
            return NearbyPharmacy(pharmacy: pharmacy, meters: distanceInMeters(from: user, to: position))
        }
        .sorted { $0.meters < $1.meters }
    return Array(sorted.prefix(entriesShown))
}
