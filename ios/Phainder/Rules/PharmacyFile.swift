import Foundation

struct PharmacyFile: Equatable, Decodable {
    let fetchedAt: Date
    let pharmacies: [Pharmacy]
}

struct Pharmacy: Equatable, Decodable {
    let id: String
    let lat: Double
    let lon: Double
    let name: String?
    let address: Address?
    /// As written in OpenStreetMap, so it can have spaces or several numbers.
    let phone: String?
    /// Missing when they aren't known, which isn't the same as closed.
    let hours: Week?
}

struct Address: Equatable, Decodable {
    let street: String?
    let postcode: String?
    let city: String?
}

private let weekInSeconds: TimeInterval = 7 * 24 * 60 * 60

func parsePharmacyFile(_ data: Data) throws -> PharmacyFile {
    let decoder = JSONDecoder()
    // The built-in .iso8601 strategy can reject the file's milliseconds.
    decoder.dateDecodingStrategy = .custom { decoder in
        let text = try decoder.singleValueContainer().decode(String.self)
        return try Date(text, strategy: Date.ISO8601FormatStyle(includingFractionalSeconds: true))
    }
    return try decoder.decode(PharmacyFile.self, from: data)
}

func addressText(_ address: Address) -> String {
    let city = [address.postcode, address.city].compactMap(\.self).joined(separator: " ")
    return [address.street, city].compactMap(\.self).filter { !$0.isEmpty }.joined(separator: ", ")
}

func isOld(fetchedAt: Date, now: Date) -> Bool {
    now.timeIntervalSince(fetchedAt) > weekInSeconds
}
