import Foundation

/// Opens Apple Maps with a route from the user's current location, which Maps finds itself.
func directionsURL(to pharmacy: Pharmacy) -> URL {
    URL(string: "https://maps.apple.com/directions?destination=\(pharmacy.lat),\(pharmacy.lon)")!
}

/// OpenStreetMap separates several numbers with ";". Only the first is called.
func callURL(for phone: String) -> URL {
    let firstNumber = phone.prefix { $0 != ";" }
    return URL(string: "tel:" + firstNumber.filter { "+0123456789".contains($0) })!
}
