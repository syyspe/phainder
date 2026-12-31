import Testing
@testable import Phainder

private struct TestError: Error {}

/// Each load waits until the test answers it.
@MainActor
private final class ControlledSource {
    private var waiting: [CheckedContinuation<Int, any Error>] = []

    func load() async throws -> Int {
        try await withCheckedThrowingContinuation { waiting.append($0) }
    }

    func waitForAttempts(_ count: Int) async {
        while waiting.count < count {
            await Task.yield()
        }
    }

    func answer(attempt: Int, with result: Result<Int, any Error>) {
        waiting[attempt - 1].resume(with: result)
    }
}

@MainActor
struct LoaderTests {
    private let source = ControlledSource()
    private let loader: Loader<Int>

    init() {
        loader = Loader(source: source.load)
    }

    /// The value it shows, or nil while it is loading or after a failure.
    private var shownValue: Int? {
        if case .ready(let value) = loader.state { value } else { nil }
    }

    private var isLoading: Bool {
        if case .loading = loader.state { true } else { false }
    }

    private var hasFailed: Bool {
        if case .failed(let error) = loader.state { error is TestError } else { false }
    }

    private func finish(_ load: Task<Void, Never>, attempt: Int, with result: Result<Int, any Error>) async {
        await source.waitForAttempts(attempt)
        source.answer(attempt: attempt, with: result)
        await load.value
    }

    @Test("is loading until the value is in")
    func becomesReady() async {
        #expect(isLoading)

        await finish(Task { await loader.load() }, attempt: 1, with: .success(1))

        #expect(shownValue == 1)
    }

    @Test("shows loading again when a failure is retried")
    func retriesFailure() async {
        await finish(Task { await loader.load() }, attempt: 1, with: .failure(TestError()))
        #expect(hasFailed)

        let retry = Task { await loader.retry() }
        await source.waitForAttempts(2)
        #expect(isLoading)

        await finish(retry, attempt: 2, with: .success(2))
        #expect(shownValue == 2)
    }

    @Test("keeps the old value while it loads a new one")
    func keepsOldValue() async {
        await finish(Task { await loader.load() }, attempt: 1, with: .success(1))

        let update = Task { await loader.load() }
        await source.waitForAttempts(2)
        #expect(shownValue == 1)

        await finish(update, attempt: 2, with: .success(2))
        #expect(shownValue == 2)
    }

    @Test("drops the result of an older attempt")
    func dropsOlderAttempt() async {
        let older = Task { await loader.load() }
        await source.waitForAttempts(1)
        let newer = Task { await loader.load() }

        await finish(newer, attempt: 2, with: .success(2))
        await finish(older, attempt: 1, with: .failure(TestError()))

        #expect(shownValue == 2)
    }
}
