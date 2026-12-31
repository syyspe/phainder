import Testing
@testable import Phainder

struct NearestTests {
    private let user = Position(lat: 60, lon: 25)

    private func pharmacy(lat: Double) -> Pharmacy {
        Pharmacy(id: "node/\(lat)", lat: lat, lon: 25, name: nil, address: nil, hours: nil)
    }

    @Test("sorts by distance")
    func sortsByDistance() {
        let nearest = pickNearest([60.02, 59.99, 60.03].map(pharmacy), from: user)

        #expect(nearest.map(\.pharmacy.lat) == [59.99, 60.02, 60.03])
        #expect(nearest[0].meters.rounded() == 1112)
    }

    @Test("picks at most ten, and leaves out the farthest")
    func picksTen() {
        let farthestFirst = (1...12).reversed().map { pharmacy(lat: 60 + Double($0) / 100) }

        let nearest = pickNearest(farthestFirst, from: user)

        #expect(nearest.count == 10)
        #expect(nearest.last?.pharmacy.lat == 60.1)
    }
}
