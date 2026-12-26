"""Build or check the source download. Do not include local builds, configs, or keys."""
from io import BytesIO
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "src/public/examples/first-transfer.zip"
FILES = (
    "README.txt",
    "run.py",
    "javascript/transfer.mjs",
    "python/transfer.py",
    "csharp/Transfer.csproj",
    "csharp/Program.cs",
    "kotlin/build.gradle.kts",
    "kotlin/settings.gradle.kts",
    "kotlin/src/main/kotlin/Transfer.kt",
    "rust/Cargo.toml",
    "rust/src/main.rs",
    "swift/Package.swift",
    "swift/Sources/Transfer/main.swift",
)


def bundle():
    # Fixed timestamps, permissions and uncompressed entries keep bytes reproducible.
    buffer = BytesIO()
    with ZipFile(buffer, "w") as archive:
        for name in FILES:
            entry = ZipInfo("first-transfer/" + name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, (ROOT / "examples" / entry.filename).read_bytes())
    return buffer.getvalue()


if __name__ == "__main__":
    if sys.argv[1:] == ["--check"]:
        if TARGET.read_bytes() != bundle():
            raise SystemExit("Rebuild with python3 etc/package-first-transfer.py")
    elif not sys.argv[1:]:
        TARGET.parent.mkdir(exist_ok=True, parents=True)
        TARGET.write_bytes(bundle())
    else:
        raise SystemExit("Usage: python3 etc/package-first-transfer.py [--check]")
