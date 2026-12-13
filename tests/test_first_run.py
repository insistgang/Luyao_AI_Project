"""Fresh-checkout configuration must work before creating private files."""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class FirstRunTests(unittest.TestCase):
    def test_config_import_without_local_settings(self):
        source = Path(__file__).resolve().parents[1] / "config.py"
        with tempfile.TemporaryDirectory() as directory:
            Path(directory, "config.py").write_text(source.read_text(), encoding="utf-8")
            result = subprocess.run(
                [sys.executable, "-c", "from config import AppSettings, public_config; "
                 "s=AppSettings.from_env(); assert not s.llm_configured; "
                 "assert not s.minimax_configured; "
                 "assert public_config(s)['config_source'] == 'unconfigured defaults'"],
                cwd=directory, capture_output=True, text=True,
            )
        self.assertEqual(result.returncode, 0, result.stderr)
