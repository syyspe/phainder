import Foundation

enum PharmacyFileError: Error {
    case unreachable(any Error)
    case badStatus(Int)
    case unreadable(any Error)
}

typealias Download = @Sendable (URL) async throws -> (Data, URLResponse)

private let fileAddress = URL(string: "https://syyspe.github.io/phainder/pharmacies.json")!

/// Stores nothing on the phone, and never answers from a cache.
private let session: URLSession = {
    let configuration = URLSessionConfiguration.ephemeral
    configuration.urlCache = nil
    return URLSession(configuration: configuration)
}()

func fetchPharmacyFile(
    download: Download = { try await session.data(from: $0) }
) async throws -> PharmacyFile {
    let (data, response) = try await answer(to: download)
    if let http = response as? HTTPURLResponse, http.statusCode != 200 {
        throw PharmacyFileError.badStatus(http.statusCode)
    }
    do {
        return try parsePharmacyFile(data)
    } catch {
        throw PharmacyFileError.unreadable(error)
    }
}

private func answer(to download: Download) async throws -> (Data, URLResponse) {
    do {
        return try await download(fileAddress)
    } catch {
        throw PharmacyFileError.unreachable(error)
    }
}
