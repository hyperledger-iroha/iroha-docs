"""Run one disposable 1 XOR transfer on a generated Iroha localnet (Python 3.11+)."""
import argparse
import json
import os
from decimal import Decimal
from http.client import HTTPConnection
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
import tomllib
from urllib.parse import quote

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
REVISION = "a75648058b70af6a961af0570ed8142520aeca8b"
XOR = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"
TORII = "http://127.0.0.1:8080"
CONFIG = ROOT / "localnet/client.toml"
CLI = ["iroha", "--config", CONFIG, "--machine"]
CLIENT_OVERRIDES = {
    "TORII_URL", "CHAIN", "NETWORK_ID", "ACCOUNT_PROFILE", "ACCOUNT_PUBLIC_KEY",
    "ACCOUNT_PRIVATE_KEY", "ACCOUNT_PRIVATE_KEY_FILE", "ACCOUNT_CHAIN_DISCRIMINANT",
}


def output(*command):
    # Even with --config, the CLI gives exported settings precedence over
    # the generated network and account checked by read_localnet().
    if command[0] == "iroha":
        env = {key: value for key, value in os.environ.items() if key not in CLIENT_OVERRIDES}
    else:
        env = None
    return subprocess.check_output(command, text=True, cwd=ROOT, env=env, timeout=320).strip()


def build(sdk):
    """Build the sample after the selected SDK's installation steps."""
    if sdk == "rust":
        # A standalone Cargo workspace needs the node's vendored dependencies.
        project = HERE / "rust"
        patches = tomllib.loads((ROOT / "Cargo.toml").read_text())["patch"]["crates-io"]
        overrides = []
        for name, spec in patches.items():
            path = ROOT / spec["path"]
            overrides.extend(["--config", f'patch.crates-io.{name}.path={json.dumps(str(path))}'])
        shutil.copyfile(ROOT / "Cargo.lock", project / "Cargo.lock")
        subprocess.run(["cargo", "build", "--manifest-path", project / "Cargo.toml",
                        "--target-dir", ROOT / "target", *overrides], cwd=ROOT, check=True)
        return [ROOT / "target/debug/first-transfer"]
    if sdk == "kotlin":
        subprocess.run(["./kotlin/gradlew", "-p", HERE / "kotlin", "installDist"],
                       cwd=ROOT, check=True)
        return ["java", f"-Djava.library.path={ROOT / 'target/release'}", "-cp",
                HERE / "kotlin/build/install/transfer/lib/*", "TransferKt"]
    if sdk == "swift":
        project = HERE / "swift"
        subprocess.run(["swift", "build", "--package-path", project], cwd=ROOT, check=True)
        return [project / ".build/debug/Transfer"]
    if sdk == "csharp":
        project = HERE / "csharp"
        # dotnet selects global.json starting at the working directory.
        subprocess.run(["dotnet", "build", project, "-c", "Release"], cwd=ROOT / "csharp", check=True)
        return ["dotnet", project / "bin/Release/net10.0/Transfer.dll"]
    if sdk == "python":
        return [sys.executable, HERE / "python/transfer.py"]
    if sdk == "javascript":
        return ["node", HERE / "javascript/transfer.mjs"]
    return None  # The CLI is already on PATH.


def read_localnet():
    config = tomllib.loads(CONFIG.read_text())
    account = config.get("account", {})
    if (config.get("torii_url") not in (TORII, TORII + "/")
            or account.get("chain_discriminant") != 753
            or config.get("network_id_file") != "genesis.expected_hash"):
        raise SystemExit("Use the default generated localnet on 127.0.0.1:8080.")
    private_key = account.get("private_key", "")
    public_key = account.get("public_key", "")
    if not (re.fullmatch(r"802620[0-9a-fA-F]{64}", private_key)
            and re.fullmatch(r"ed0120[0-9a-fA-F]{64}", public_key)):
        raise SystemExit("Use the generated Ed25519 client.")
    # The CLI requires the exact public key literal, including its prefix
    # and canonical casing. Only the SDKs receive raw hexadecimal bytes.
    return public_key, {
        "IROHA_TORII_URL": TORII,
        "IROHA_NETWORK_ID": CONFIG.with_name("genesis.expected_hash").read_text().strip(),
        "IROHA_ASSET_DEFINITION": XOR,
        # The Python SDK requires exactly 64 lowercase hexadecimal digits.
        "IROHA_PUBLIC_KEY_HEX": public_key[6:].lower(),
        "IROHA_PRIVATE_KEY_HEX": private_key[6:].lower(),
    }


def address(public_key):
    return output("iroha", "tools", "address", "convert", "--network-prefix", "753", public_key)


def get(path):
    connection = HTTPConnection("127.0.0.1", 8080, timeout=10)
    try:
        connection.request("GET", path, headers={"Accept": "application/json"})
        response = connection.getresponse()
        if response.status != 200:
            raise RuntimeError(f"GET {path} returned HTTP {response.status}")
        return json.load(response)
    finally:
        connection.close()


def balance(account):
    path = f"/v1/accounts/{quote(account, safe='')}/assets"
    page = get(path + "?filter=" + quote(f'asset = "{XOR}"', safe=""))
    rows = [row for row in page["items"] if row["account_id"] == account
            and row["asset"] == XOR and row["scope"] == "global"]
    if page.get("next_cursor") or len(rows) != 1:
        raise RuntimeError(f"Expected a single global XOR balance for {account}")
    return Decimal(rows[0]["quantity"])


def verify(recipient):
    # A read replica may still be catching up with the committed block.
    for attempt in range(10):
        try:
            quantity = balance(recipient)
            if quantity != 1:
                raise RuntimeError(f"Expected 1 XOR, found {quantity}")
            return
        except (RuntimeError, OSError):
            if attempt == 9:
                raise
            time.sleep(1)


def transfer(sdk):
    started = time.monotonic()
    if output("git", "rev-parse", "HEAD") != REVISION:
        raise SystemExit(f"Run from the Iroha checkout at {REVISION}.")
    if not CONFIG.is_file():
        raise SystemExit("Generate and start ./localnet first.")
    sender_key, env = read_localnet()
    sender = address(sender_key)
    print("Block", get("/status")["blocks"], flush=True)
    print("Sender XOR", balance(sender), flush=True)
    command = build(sdk)
    with tempfile.TemporaryDirectory() as temp:
        keys = Path(temp) / "recipient"
        output("kagami", "keys", "--algorithm", "ed25519", "--out-dir", keys)
        recipient = address((keys / "public.key").read_text().strip())
        print("Recipient", recipient, flush=True)
        if command:
            env["IROHA_RECIPIENT"] = recipient
            if sdk == "csharp":
                for name in ("DYLD_LIBRARY_PATH", "LD_LIBRARY_PATH"):
                    env[name] = os.pathsep.join(filter(None, [str(ROOT / "target/release"), os.getenv(name)]))
            subprocess.run(command, cwd=ROOT, env={**os.environ, **env}, check=True, timeout=320)
        else:
            receipt = json.loads(output(*CLI, "--fee-payer", "authority", "ledger", "asset",
                                        "transfer", "--definition", XOR, "--account", sender,
                                        "--to", recipient, "--quantity", "1"))
            print("Transaction", receipt["hash"], flush=True)
        verify(recipient)
        print(f"Applied and verified in {time.monotonic() - started:.1f} s")
        print("Recipient XOR 1")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sdk", choices=["cli", "python", "javascript", "rust", "kotlin", "swift", "csharp"])
    try:
        transfer(parser.parse_args().sdk)
    except (OSError, RuntimeError, subprocess.SubprocessError) as error:
        raise SystemExit(f"{error}\nIf submitted, check the hash with tx status before any new transfer.")
