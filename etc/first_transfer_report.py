"""Choose Linux clients and summarize isolated first-transfer workflow jobs."""
import json
from pathlib import Path
import re
import sys

LINUX_CLIENTS = ("cli", "rust", "javascript", "python", "kotlin", "csharp")


def clients(selection):
    if selection == "all":
        return LINUX_CLIENTS
    if selection not in LINUX_CLIENTS:
        raise ValueError(f"Unsupported Linux client: {selection}")
    return (selection,)


def summary(selection, directory):
    selected = clients(selection)
    passed = attempted = 0
    rows = []
    for sdk in selected:
        result = directory / f"{sdk}.txt"
        label = "No report"
        elapsed = "—"
        if result.is_file():
            attempted += 1
            result_text = result.read_text().strip()
            match = re.fullmatch(r"Applied and verified in ([0-9]+\.[0-9]) s", result_text)
            if match:
                passed += 1
                label = "Passed"
                elapsed = f"{match[1]} s"
            else:
                label = "Failed"
        rows.append(f"| {sdk} | {label} | {elapsed} |")
    report = [
        "## First transfer on Linux",
        "",
        f"**{passed} of {attempted} attempted clients passed.** "
        f"{len(selected)} selected, {len(selected) - attempted} missing reports.",
        "",
        "| Client | Result | Time to verified transfer |",
        "| --- | --- | ---: |",
        *rows,
        "",
        "Time starts when the launcher runs and ends after balance verification. "
        "Node and SDK installation, Rust precompilation and network startup are excluded.",
    ]
    return "\n".join(report), passed == len(selected)


if __name__ == "__main__":
    if len(sys.argv) == 2:
        print(json.dumps(clients(sys.argv[1])))
    else:
        markdown, complete = summary(sys.argv[1], Path(sys.argv[2]))
        print(markdown)
        sys.exit(0 if complete else 1)
