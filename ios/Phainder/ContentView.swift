import SwiftUI

struct ContentView: View {
    @Environment(\.scenePhase) private var scenePhase
    @State private var wasInBackground = false
    @State private var location: Loader<UserLocation>
    @State private var file: Loader<PharmacyFile>

    init(sources: Sources) {
        _location = State(initialValue: Loader(source: sources.location))
        _file = State(initialValue: Loader(source: sources.file))
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text("heading")
                    .font(.overpass(.bold, size: 24, relativeTo: .title2))
                    .accessibilityAddTraits(.isHeader)
                    .padding(.bottom, 16)
                content
                FooterView(fetchedAt: fetchedAt)
                    .padding(.top, 32)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 16)
            .padding(.top, 12)
            .padding(.bottom, 24)
        }
        .font(.overpass(.regular, size: 16))
        .foregroundStyle(Color.ink)
        .background(Color.page)
        .overlay(alignment: .top) {
            // Without it, the scrolled list shows through the clock.
            Color.page.ignoresSafeArea(edges: .top).frame(height: 0)
        }
        .task { await location.load() }
        .task { await file.load() }
        .onChange(of: scenePhase) { updateOnReturn() }
    }

    /// The user may have moved, or allowed the location in Settings. The permission prompt
    /// only makes the app inactive, so it doesn't count as leaving.
    private func updateOnReturn() {
        if scenePhase == .background {
            wasInBackground = true
        } else if scenePhase == .active && wasInBackground {
            wasInBackground = false
            Task { await location.load() }
            Task { await file.load() }
        }
    }

    @ViewBuilder private var content: some View {
        if case .failed(let error) = location.state {
            locationNotice(for: error)
        } else if case .failed = file.state {
            NoticeView(message: "fileFailed", onRetry: file.retry)
        } else if case .ready(let user) = location.state, case .ready(let loaded) = file.state {
            if isOld(fetchedAt: loaded.fetchedAt, now: .now) {
                WarningView(message: "oldData", identifier: "oldData")
            }
            if user.isApproximate {
                WarningView(message: "approximate", identifier: "approximate")
            }
            PharmacyList(nearest: pickNearest(sortByDistance(loaded.pharmacies, from: user.position)))
        } else {
            Text("loading")
        }
    }

    private func locationNotice(for error: any Error) -> NoticeView {
        if case LocationError.refused = error {
            NoticeView(message: "locationRefused", offersSettings: true, onRetry: location.retry)
        } else {
            NoticeView(message: "locationNotFound", onRetry: location.retry)
        }
    }

    private var fetchedAt: Date? {
        if case .ready(let loaded) = file.state { loaded.fetchedAt } else { nil }
    }
}
