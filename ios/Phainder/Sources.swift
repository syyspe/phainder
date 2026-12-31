import Foundation

/// Where the screen loads from, and its clock. The UI tests replace these.
struct Sources {
    var location: @MainActor () async throws -> UserLocation = { try await LocationRequest().location() }
    var file: @MainActor () async throws -> PharmacyFile = { try await fetchPharmacyFile() }
    var clock: @MainActor () -> Date = { .now }
}
