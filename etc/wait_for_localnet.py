"""Wait for the four validators in a generated, loopback-only localnet."""
from http.client import HTTPConnection, HTTPException
import os
from pathlib import Path
import time


def probe(port):
    connection = HTTPConnection("127.0.0.1", port, timeout=3)
    try:
        connection.request("GET", "/readyz")
        response = connection.getresponse()
        if response.status == 200 and response.read().strip() == b"Ready":
            return "ready"
        return f"HTTP {response.status}"
    except (OSError, HTTPException) as error:
        return type(error).__name__
    finally:
        connection.close()


def wait(directory, timeout=300):
    start = time.monotonic()
    pids = [int((directory / f"peer{i}.pid").read_text()) for i in range(4)]
    previous = None
    while True:
        states = []
        for i, pid in enumerate(pids):
            if pid <= 0:
                raise ValueError(f"Invalid peer{i} PID")
            try:
                os.kill(pid, 0)  # Check that the generated validator is still running.
            except ProcessLookupError:
                raise RuntimeError(f"peer{i} exited during localnet startup") from None
            states.append(probe(8080 + i))
        if states != previous:
            print(" ".join(f"peer{i}={state}" for i, state in enumerate(states)), flush=True)
            previous = states
        if all(state == "ready" for state in states):
            return
        if time.monotonic() - start >= timeout:
            raise TimeoutError(f"The localnet was not ready after {timeout}s")
        time.sleep(2)


if __name__ == "__main__":
    wait(Path("localnet"))
