/// Where the screen loads from. The UI tests replace these.
struct Sources {
    var location: @MainActor () async throws -> UserLocation = { try await LocationRequest().location() }
    var file: @MainActor () async throws -> PharmacyFile = { try await fetchPharmacyFile() }
}
