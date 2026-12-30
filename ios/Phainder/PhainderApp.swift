import SwiftUI

@main
struct PhainderApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView(sources: sources)
        }
    }

    private var sources: Sources {
        #if DEBUG
        uiTestSources(environment: ProcessInfo.processInfo.environment)
        #else
        Sources()
        #endif
    }
}
