// swift-tools-version: 6.0
// Only the app's rules and their tests, so that they can be tested without a Mac.
// The app itself is built from project.yml.
import PackageDescription

let package = Package(
    name: "Phainder",
    targets: [
        .target(name: "Phainder", path: "Phainder/Rules"),
        .testTarget(name: "PhainderTests", dependencies: ["Phainder"], path: "PhainderTests/Rules")
    ]
)
