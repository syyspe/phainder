import Observation
import OSLog

private let logger = Logger(subsystem: "io.github.syyspe.Phainder", category: "loading")

/// The only place that catches errors for the user: it logs each failure once, and the
/// screen chooses a message.
@MainActor
@Observable
final class Loader<Value> {
    enum State {
        case loading
        case failed(any Error)
        case ready(Value)
    }

    private(set) var state = State.loading
    private let source: @MainActor () async throws -> Value
    private var latestAttempt = 0

    init(source: @escaping @MainActor () async throws -> Value) {
        self.source = source
    }

    /// Keeps showing the earlier result until the new one is in.
    func load() async {
        latestAttempt += 1
        let attempt = latestAttempt
        let result = await loadFromSource()
        // iOS can cut off a request in the background. It must not replace a newer result.
        if attempt == latestAttempt {
            state = result
        }
    }

    func retry() async {
        state = .loading
        await load()
    }

    private func loadFromSource() async -> State {
        do {
            return .ready(try await source())
        } catch {
            logger.error("Loading failed: \(String(describing: error), privacy: .public)")
            return .failed(error)
        }
    }
}
