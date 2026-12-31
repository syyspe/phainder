import Testing
@testable import Phainder

struct NearestTests {
    private let user = Position(lat: 60, lon: 25)
    private let noonOnWednesday = FinnishTime(weekday: 4, time: "12:00")
    private let closed = Week(mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [])
    private let open = Week(
        mon: [], tue: [], wed: [TimeRange(opens: "09:00", closes: "18:00")], thu: [], fri: [], sat: [], sun: []
    )

    private func pharmacy(lat: Double, hours: Week? = nil) -> Pharmacy {
        Pharmacy(id: "node/\(lat)", lat: lat, lon: 25, name: nil, address: nil, phone: nil, hours: hours)
    }

    /// One pharmacy for each of the hours, each farther than the one before.
    private func sorted(hours: [Week?]) -> [NearbyPharmacy] {
        let pharmacies = hours.enumerated().map { index, hours in
            pharmacy(lat: 60 + Double(index + 1) / 100, hours: hours)
        }
        return sortByDistance(pharmacies, from: user)
    }

    @Test("sorts by distance")
    func sortsByDistance() {
        let sorted = sortByDistance([60.02, 59.99, 60.03].map { pharmacy(lat: $0) }, from: user)

        #expect(sorted.map(\.pharmacy.lat) == [59.99, 60.02, 60.03])
        #expect(sorted[0].meters.rounded() == 1112)
    }

    @Test("picks at most ten, and leaves out the farthest")
    func picksTen() {
        let farthestFirst = (1...12).reversed().map { pharmacy(lat: 60 + Double($0) / 100) }

        let nearest = pickNearest(sortByDistance(farthestFirst, from: user))

        #expect(nearest.count == 10)
        #expect(nearest.last?.pharmacy.lat == 60.1)
    }

    @Test("picks open ones from beyond the ten nearest")
    func picksOpenOnesFartherAway() {
        let sorted = sorted(hours: [closed, nil] + Array(repeating: closed, count: 9) + [open])

        #expect(pickNearestOpen(sorted, at: noonOnWednesday) == [sorted[11]])
    }

    @Test("picks at most ten open ones")
    func picksTenOpen() {
        let sorted = sorted(hours: [closed] + Array(repeating: open, count: 11))

        #expect(pickNearestOpen(sorted, at: noonOnWednesday) == Array(sorted[1...10]))
    }

    @Test("counts unknown hours only among the ten nearest")
    func countsUnknownHours() {
        let sorted = sorted(hours: [nil, nil] + Array(repeating: open, count: 7) + [nil, nil, nil])

        #expect(countUnknownHours(sorted) == 3)
    }
}
