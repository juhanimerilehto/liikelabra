"""Liikelabra. Uses the local Node.js 20+ runtime. No external Python dependencies."""
import json
from pathlib import Path
import shutil
import subprocess

__version__ = "1.0.0"
__all__ = ["tools", "cases", "run", "run_case", "save_work", "__version__"]
_ROOT = Path(__file__).resolve().parent


def tools():
    """Return a fresh list of bilingual field contracts."""
    return json.loads((_ROOT / "src/specs.json").read_text(encoding="utf-8"))["tools"]


def cases(method):
    """List the alternative datasets and example options, numbered from 1."""
    match = next((s for s in tools() if str(method).casefold() in
                  (str(s["id"]), s["key"], s["name"].casefold())), None)
    if not match:
        raise ValueError(f"Unknown method {method}")
    data = json.loads((_ROOT / "src/cases.json").read_text(encoding="utf-8"))
    return [dict(e, number=i) for i, e in enumerate(data[str(match["id"])], 1)]


def _bridge(method, data, lang, options, case_number=None, save=False):
    if lang not in ("fi", "en"):
        raise ValueError('Use lang="fi" or lang="en"')
    if case_number is not None and (type(case_number) is not int or case_number < 1 or data is not None):
        raise ValueError("Choose either a data input or a positive case number")
    if isinstance(data, Path):
        limit = 32 if data.suffix.lower() == ".json" else 12
        if data.stat().st_size > limit * 1024 * 1024:
            raise ValueError(f"File exceeds {limit} MB")
        data = data.read_text(encoding="utf-8-sig")
    elif hasattr(data, "to_dict") and hasattr(data, "columns") and hasattr(data, "isna"):
        if not data.columns.is_unique:
            raise ValueError("DataFrame column names must be distinct")
        data = data.astype(object).where(~data.isna(), None).to_dict("records")
    elif data is not None and not isinstance(data, str):
        data = list(data)
    node = shutil.which("node")
    if not node:
        raise RuntimeError("Install Node.js 20 or newer to use the Python interface.")
    payload = json.dumps(dict(id=method, rows=data, options=options, lang=lang,
                              caseNumber=case_number, save=save), allow_nan=False, ensure_ascii=False)
    p = subprocess.run([node, str(_ROOT / "cli.cjs"), "bridge"], input=payload, capture_output=True,
                       encoding="utf-8", timeout=120, cwd=_ROOT, check=False)
    if p.returncode:
        raise ValueError(p.stderr.strip())
    return p.stdout if save else json.loads(p.stdout)


def run(method, data=None, *, lang="fi", **options):
    """Run on dict rows, a DataFrame, CSV/TSV or work text, or a pathlib.Path.
    None uses the main example. Use ISO dates and plain numeric or text columns.
    Returns summary, metrics, table, chart, audit and optional outlook and reports.
    """
    return _bridge(method, data, lang, options)


def run_case(method, number=1, *, lang="fi", **options):
    """Run alternative number 1, 2, ... using its settings and any overrides."""
    return _bridge(method, None, lang, options, number)


def save_work(method, data=None, *, lang="fi", case_number=None, **options):
    """Return a validated, unencrypted JSON string for the browser. No file is written."""
    return _bridge(method, data, lang, options, case_number, save=True)
