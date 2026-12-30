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
        if case .ready(let user) = location.state, case .ready(let loaded) = file.state {
            PharmacyList(nearest: pickNearest(loaded.pharmacies, from: user.position))
        } else {
            Text("loading")
        }
    }

    private var fetchedAt: Date? {
        if case .ready(let loaded) = file.state { loaded.fetchedAt } else { nil }
    }
}
