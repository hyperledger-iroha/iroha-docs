"""Build or check the downloadable example used by the Launch Iroha 3 guide."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = ROOT / "examples" / "iroha-trade-poc"
ARCHIVE = ROOT / "src" / "public" / "downloads" / "iroha-trade-poc.zip"
GUIDE = Path("get-started") / "launch-iroha.md"
# Keep generated keys, Docker state and ledger volumes out of the download.
FILES = (
    "README.md", "poc.py", "LICENSE", "build-support/Dockerfile",
    "build-support/Cargo.lock", "build-support/fresh-client.patch",
    "build-support/lane-preimages.patch",
)


def package():
    ARCHIVE.parent.mkdir(parents=True, exist_ok=True)
    temporary = ARCHIVE.with_suffix(".tmp")
    with ZipFile(temporary, "w") as archive:
        for name in FILES:
            entry = ZipInfo(f"{EXAMPLE.name}/{name}", (2026, 11, 9, 0, 0, 0))
            entry.compress_type = ZIP_DEFLATED
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, (EXAMPLE / name).read_bytes())
    temporary.replace(ARCHIVE)


def check(digest):
    with ZipFile(ARCHIVE) as archive:
        expected = [f"{EXAMPLE.name}/{name}" for name in FILES]
        if sorted(archive.namelist()) != sorted(expected):
            raise SystemExit("The public ZIP contains unexpected or missing files.")
        for name, member in zip(FILES, expected):
            if archive.read(member) != (EXAMPLE / name).read_bytes():
                raise SystemExit(f"Rebuild the public ZIP after changing {name}.")
    kit_commit = kit_source_commit()
    executable = validator_executable()
    reference_commit = json.loads((ROOT / "provenance" / "iroha.json").read_text(encoding="utf-8"))["source"]["commit"]
    if f"`{kit_commit}`" not in (EXAMPLE / "README.md").read_text(encoding="utf-8"):
        raise SystemExit(f"The kit README must name its Iroha build commit {kit_commit}.")
    if f'IMAGE = "iroha-trade-poc:{kit_commit[:10]}-' not in (EXAMPLE / "poc.py").read_text(encoding="utf-8"):
        raise SystemExit(f"The launcher image tag must name the kit build commit {kit_commit[:10]}.")
    # The launch guide must state the kit's own Iroha commit and daemon executable. They differ from the
    # reference commit in provenance/iroha.json, which the rest of the site documents.
    required = {
        f"{digest}  {ARCHIVE.name}": "the SHA-256 of the public ZIP",
        f"`{kit_commit}`": "the kit's Iroha build commit",
        f"`{executable.rsplit('/', 1)[1]}`": "the kit's validator executable",
        f"`{reference_commit}`": "the site's reference commit from provenance/iroha.json",
    }
    guides = [ROOT / "src" / GUIDE, *sorted((ROOT / "src").glob(f"*/{GUIDE.as_posix()}"))]
    for path in guides:
        text = path.read_text(encoding="utf-8")
        for literal, meaning in required.items():
            if literal not in text:
                raise SystemExit(f"{path.relative_to(ROOT)} must state {meaning}: {literal}")


def kit_source_commit():
    dockerfile = (EXAMPLE / "build-support" / "Dockerfile").read_text(encoding="utf-8")
    fetched = re.findall(r"git fetch --quiet --depth 1 origin ([0-9a-f]{40})\b", dockerfile)
    verified = re.findall(r'test "\$\(git rev-parse HEAD\)" = ([0-9a-f]{40})\b', dockerfile)
    if len(fetched) != 1 or verified != fetched:
        raise SystemExit("The kit Dockerfile must fetch and verify exactly one full Iroha commit.")
    return fetched[0]


def validator_executable():
    launcher = (EXAMPLE / "poc.py").read_text(encoding="utf-8")
    entrypoints = set(re.findall(r'"entrypoint": \["(/usr/local/bin/[A-Za-z0-9_]+)"\], "command": \["--config"', launcher))
    if len(entrypoints) != 1:
        raise SystemExit("The kit launcher must start every validator with one executable.")
    executable = entrypoints.pop()
    dockerfile = (EXAMPLE / "build-support" / "Dockerfile").read_text(encoding="utf-8")
    name = executable.rsplit("/", 1)[1]
    if f"--bin {name}" not in dockerfile or f"strip -o /out/{name} " not in dockerfile:
        raise SystemExit(f"The kit Dockerfile must build the launcher's validator executable {name}.")
    return executable


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Validate the checked-in ZIP and guide")
    args = parser.parse_args()
    if not args.check:
        package()
    digest = hashlib.sha256(ARCHIVE.read_bytes()).hexdigest()
    print(f"{digest}  {ARCHIVE.name}")
    if args.check:
        check(digest)
