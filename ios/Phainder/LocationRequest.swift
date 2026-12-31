import CoreLocation

struct UserLocation: Equatable {
    let position: Position
    /// The user has allowed only an approximate location, which can be kilometres off.
    let isApproximate: Bool
}

enum LocationError: Error {
    case refused
    case notFound(any Error)
}

/// Asks for the location once, and for the permission first if the user hasn't answered yet.
/// Make a new one for each request.
@MainActor
final class LocationRequest: NSObject, @preconcurrency CLLocationManagerDelegate {
    private let manager = CLLocationManager()
    private var continuation: CheckedContinuation<UserLocation, any Error>?
    private var isLocating = false

    func location() async throws -> UserLocation {
        try await withCheckedThrowingContinuation { continuation in
            self.continuation = continuation
            manager.desiredAccuracy = kCLLocationAccuracyHundredMeters
            manager.delegate = self
            manager.requestWhenInUseAuthorization() // does nothing if the user has already answered
            followAuthorization()
        }
    }

    /// iOS can call this more than once for one answer.
    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        followAuthorization()
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        let coordinate = locations.last!.coordinate // iOS always gives at least one
        finish(.success(UserLocation(
            position: Position(lat: coordinate.latitude, lon: coordinate.longitude),
            isApproximate: manager.accuracyAuthorization == .reducedAccuracy
        )))
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: any Error) {
        let isRefused = (error as? CLError)?.code == .denied
        finish(.failure(isRefused ? LocationError.refused : LocationError.notFound(error)))
    }

    private func followAuthorization() {
        switch manager.authorizationStatus {
        case .notDetermined:
            break // the user hasn't answered yet
        case .denied, .restricted:
            finish(.failure(LocationError.refused))
        default:
            locateOnce()
        }
    }

    private func locateOnce() {
        if isLocating { return }
        isLocating = true
        manager.requestLocation()
    }

    /// A continuation may be resumed only once.
    private func finish(_ result: Result<UserLocation, any Error>) {
        continuation?.resume(with: result)
        continuation = nil
    }
}
