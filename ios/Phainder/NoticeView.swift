import SwiftUI

/// Says what went wrong, in place of the list.
struct NoticeView: View {
    @Environment(\.openURL) private var openURL
    let message: LocalizedStringKey
    var offersSettings = false
    let onRetry: () async -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(message)
                .accessibilityIdentifier("message")
            if offersSettings {
                Button("openSettings") { openURL(URL(string: UIApplication.openSettingsURLString)!) }
            }
            Button("retry") {
                Task { await onRetry() }
            }
        }
        .buttonStyle(NoticeButtonStyle())
        .noticeBox()
    }
}

/// A warning above the list.
struct WarningView: View {
    let message: LocalizedStringKey
    let identifier: String

    var body: some View {
        Text(message)
            .accessibilityIdentifier(identifier)
            .noticeBox()
            .padding(.bottom, 16)
    }
}

private struct NoticeButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.overpass(.semiBold, size: 16))
            .padding(.horizontal, 20)
            .padding(.vertical, 8)
            .frame(minHeight: 44)
            .foregroundStyle(.white)
            .background(Color.ink, in: .rect(cornerRadius: 6))
            .opacity(configuration.isPressed ? 0.8 : 1)
    }
}

private extension View {
    func noticeBox() -> some View {
        self
            .padding(.horizontal, 24)
            .padding(.vertical, 16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.notice, in: .rect(cornerRadius: 12))
    }
}
