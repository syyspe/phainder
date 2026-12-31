struct NearbyPharmacy: Equatable {
    let pharmacy: Pharmacy
    let meters: Double
}

private let entriesShown = 10

/// All the pharmacies, nearest first.
func sortByDistance(_ pharmacies: [Pharmacy], from user: Position) -> [NearbyPharmacy] {
    pharmacies
        .map { pharmacy in
            let position = Position(lat: pharmacy.lat, lon: pharmacy.lon)
            return NearbyPharmacy(pharmacy: pharmacy, meters: distanceInMeters(from: user, to: position))
        }
        .sorted { $0.meters < $1.meters }
}

func pickNearest(_ sorted: [NearbyPharmacy]) -> [NearbyPharmacy] {
    Array(sorted.prefix(entriesShown))
}

/// The nearest open ones, however far they are.
func pickNearestOpen(_ sorted: [NearbyPharmacy], at now: FinnishTime) -> [NearbyPharmacy] {
    pickNearest(sorted.filter { openingState(of: $0.pharmacy.hours, at: now) == .open })
}

/// How many of the entries shown without the filter have unknown hours.
func countUnknownHours(_ sorted: [NearbyPharmacy]) -> Int {
    pickNearest(sorted).count { $0.pharmacy.hours == nil }
}
