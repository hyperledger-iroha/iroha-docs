// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "Transfer",
    platforms: [.macOS(.v12)],
    dependencies: [.package(name: "IrohaSwift", path: "../../IrohaSwift")],
    targets: [
        .executableTarget(
            name: "Transfer",
            dependencies: [.product(name: "IrohaSwift", package: "IrohaSwift")]
        )
    ]
)
