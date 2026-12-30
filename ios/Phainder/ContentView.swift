import SwiftUI

struct ContentView: View {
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
        .task { await location.load() }
        .task { await file.load() }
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
            PharmacyList(nearest: pickNearest(loaded.pharmacies, from: user.position))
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
