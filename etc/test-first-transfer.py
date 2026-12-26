"""Offline tests for the downloadable transfer. Run with Python 3.11 or later."""
import contextlib
from decimal import Decimal
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

from first_transfer_report import clients, summary

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "examples/first-transfer"))
import run


class TransferTest(unittest.TestCase):
    def test_refuse_another_checkout(self):
        with patch.object(run, "output", return_value="old"), patch.object(run, "build") as build:
            with self.assertRaisesRegex(SystemExit, run.REVISION):
                run.transfer("cli")
            build.assert_not_called()

    def test_only_generated_localnet(self):
        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / "client.toml"
            config.write_text('torii_url="https://public.invalid/"\n[account]\n')
            with patch.object(run, "CONFIG", config):
                with self.assertRaisesRegex(SystemExit, "localnet"):
                    run.read_localnet()

    def test_require_exact_decimal_in_global_scope(self):
        row = {"account_id": "account", "asset": run.XOR, "scope": "global",
               "quantity": "1.0000000000000001"}
        with patch.object(run, "get", return_value={"items": [row]}) as get:
            self.assertEqual(run.balance("account"), Decimal(row["quantity"]))
            self.assertIn("/v1/accounts/account/assets", get.call_args.args[0])
            self.assertIn(run.XOR, get.call_args.args[0])
            with self.assertRaises(RuntimeError):
                run.balance("different-account")
            row["scope"] = "dataspace:2"
            with self.assertRaises(RuntimeError):
                run.balance("account")

    def test_dont_accept_a_wrong_post_state(self):
        with patch.object(run, "balance", return_value=Decimal("1.0000000000000001")), \
                patch.object(run.time, "sleep"):
            with self.assertRaisesRegex(RuntimeError, "Expected 1 XOR"):
                run.verify("recipient")

    def test_retry_reads_but_submit_only_once(self):
        with tempfile.TemporaryDirectory() as directory:
            local = Path(directory)
            config = local / "client.toml"
            config.write_text('torii_url="http://127.0.0.1:8080/"\n'
                              'network_id_file="genesis.expected_hash"\n'
                              '[account]\nchain_discriminant=753\n'
                              f'private_key="802620{"1" * 64}"\npublic_key="ed0120{"2" * 64}"\n')
            (local / "genesis.expected_hash").write_text("example")
            submissions = []

            def fake_command(*cmd):
                if cmd[0] == "git":
                    return run.REVISION
                if cmd[0] == "kagami":
                    cmd[-1].mkdir()
                    (cmd[-1] / "public.key").write_text("recipient")
                    return ""
                if "convert" in cmd:
                    return cmd[-1]
                self.assertIn("transfer", cmd)
                submissions.append(cmd)
                return json.dumps({"hash": "transaction-hash"})

            stdout = io.StringIO()
            with patch.object(run, "CONFIG", config), patch.object(run, "output", fake_command), \
                    patch.object(run, "get", return_value={"blocks": 1}), \
                    patch.object(run, "balance", side_effect=[Decimal(10), OSError(), Decimal(1)]), \
                    patch.object(run.time, "sleep"), contextlib.redirect_stdout(stdout):
                run.transfer("cli")
            self.assertEqual(len(submissions), 1)
            self.assertIn("transaction-hash", stdout.getvalue())
            self.assertIn("Applied and verified in ", stdout.getvalue())
            self.assertTrue(stdout.getvalue().endswith("Recipient XOR 1\n"))
            self.assertNotIn("1" * 64, stdout.getvalue())


class ReportTest(unittest.TestCase):
    def test_selection(self):
        self.assertEqual(set(clients("all")), {"cli", "rust", "javascript", "python", "kotlin", "csharp"})
        self.assertEqual(clients("rust"), ("rust",))
        with self.assertRaises(ValueError):
            clients("swift")

    def test_retain_failures_and_missing_jobs(self):
        with tempfile.TemporaryDirectory() as directory:
            results = Path(directory)
            (results / "cli.txt").write_text("Applied and verified in 12.4 s\n")
            (results / "kotlin.txt").write_text("failed\n")
            (results / "python.txt").write_text("Incomplete verification")
            report, complete = summary("all", results)
            self.assertFalse(complete)
            self.assertIn("1 of 3 attempted clients passed", report)
            self.assertIn("3 missing reports", report)
            self.assertIn("| cli | Passed | 12.4 s |", report)
            self.assertIn("| kotlin | Failed |", report)
            self.assertIn("| python | Failed |", report)
            self.assertIn("| csharp | No report |", report)
            # A single-client run should ignore other clients' files.
            report, complete = summary("cli", results)
            self.assertTrue(complete)
            self.assertNotIn("kotlin", report)

    def test_all_clients_pass(self):
        with tempfile.TemporaryDirectory() as directory:
            results = Path(directory)
            for client in clients("all"):
                (results / f"{client}.txt").write_text("Applied and verified in 1.2 s\n")
            report, complete = summary("all", results)
            self.assertTrue(complete)
            self.assertIn("6 of 6 attempted clients passed", report)


if __name__ == "__main__":
    unittest.main()
