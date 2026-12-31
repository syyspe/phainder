import Foundation

struct Position: Equatable {
    let lat: Double
    let lon: Double
}

private let earthRadiusInMeters = 6_371_000.0

/// Straight-line distance over the earth's surface, by the haversine formula.
func distanceInMeters(from start: Position, to end: Position) -> Double {
    let halfLat = toRadians(end.lat - start.lat) / 2
    let halfLon = toRadians(end.lon - start.lon) / 2
    let latFactor = cos(toRadians(start.lat)) * cos(toRadians(end.lat))
    let haversine = pow(sin(halfLat), 2) + latFactor * pow(sin(halfLon), 2)
    return 2 * earthRadiusInMeters * asin(sqrt(haversine))
}

func distanceText(_ meters: Double, locale: Locale) -> String {
    // From 995 m, rounding to 10 m would give "1000 m".
    if meters < 995 {
        return numberText((meters / 10).rounded() * 10, locale: locale) + "\u{00A0}m"
    }
    let kilometers = meters / 1000
    let rounded = kilometers < 10 ? (kilometers * 10).rounded() / 10 : kilometers.rounded()
    return numberText(rounded, locale: locale) + "\u{00A0}km"
}

private func numberText(_ value: Double, locale: Locale) -> String {
    value.formatted(.number.precision(.fractionLength(0...1)).locale(locale))
}

private func toRadians(_ degrees: Double) -> Double {
    degrees * .pi / 180
}
