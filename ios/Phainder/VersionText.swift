import Foundation

func versionText(in bundle: Bundle) -> String {
    guard let version = bundle.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String else {
        fatalError("The bundle has no CFBundleShortVersionString: check MARKETING_VERSION in ios/project.yml")
    }
    return "Version \(version)"
}
