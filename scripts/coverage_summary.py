"""Enforce the backend line floor and report comparable Python and TypeScript coverage."""

from __future__ import annotations

import argparse
import json
import os
import tomllib
from pathlib import Path


def main() -> None:
    """Summarize measured lines and branches and write the README badge data."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("backend", type=Path)
    parser.add_argument("frontend", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    backend = json.loads(args.backend.read_text())["totals"]
    frontend = json.loads(args.frontend.read_text())["total"]
    config = tomllib.loads(Path("pyproject.toml").read_text())

    report: dict[str, object] = {"commit": os.environ.get("GITHUB_SHA")}
    args.output.mkdir(parents=True, exist_ok=True)
    for metric, covered_key, total_key in (
        ("lines", "covered_lines", "num_statements"),
        ("branches", "covered_branches", "num_branches"),
    ):
        backend_covered = int(backend[covered_key])
        backend_total = int(backend[total_key])
        frontend_covered = int(frontend[metric]["covered"])
        frontend_total = int(frontend[metric]["total"])
        covered = backend_covered + frontend_covered
        total = backend_total + frontend_total
        if not backend_total or not frontend_total:
            msg = f"No executable {metric} were measured for one component"
            raise SystemExit(msg)
        backend_percent = 100 * backend_covered / backend_total
        print(
            f"{metric.capitalize()}: {100 * covered / total:.2f}% overall "
            f"({covered}/{total}), {backend_percent:.2f}% backend, "
            f"{100 * frontend_covered / frontend_total:.2f}% frontend"
        )
        if metric == "lines":
            floor = config["tool"]["coverage"]["report"]["fail_under"]
            if backend_percent < floor:
                msg = f"Backend line coverage {backend_percent:.2f}% falls below {floor}%"
                raise SystemExit(msg)

        report[metric] = {
            "backend": {"covered": backend_covered, "total": backend_total},
            "frontend": {"covered": frontend_covered, "total": frontend_total},
            "combined": {"covered": covered, "total": total},
        }
        label = "line coverage" if metric == "lines" else "branch coverage"
        badge = {
            "schemaVersion": 1,
            "label": label,
            "message": f"{100 * covered / total:.2f}%",
            "color": "blue",
        }
        (args.output / f"{metric}.json").write_text(json.dumps(badge) + "\n")

    (args.output / "metrics.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
