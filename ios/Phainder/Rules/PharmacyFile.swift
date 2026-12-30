struct Pharmacy: Equatable {
    let id: String
    let lat: Double
    let lon: Double
    let name: String?
    let address: Address?
}

struct Address: Equatable {
    let street: String?
    let postcode: String?
    let city: String?
}
