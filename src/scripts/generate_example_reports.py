#!/usr/bin/env python3
import argparse
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List


def ensure_dirs(base: Path) -> None:
    for sub in ["met", "taf", "raf", "warn", "sig", "air", "pendag"]:
        (base / sub).mkdir(parents=True, exist_ok=True)


def write_text(path: Path, content: str) -> None:
    path.write_text(content, encoding="utf-8")


def gen_metar(base: Path, fname: str, dd: str, hh: str, mm: str, stations: List[str]) -> Path:
    lines = []
    for i, st in enumerate(stations):
        if i == 0:
            lines.append(f"METAR {st} {dd}{hh}{mm}Z 14005KT CAVOK 25/10 Q1013 NOSIG")
        else:
            lines.append(f"METAR {st} {dd}{hh}{mm}Z 09008KT 9999 FEW020 20/08 Q1015")
    content = "\n".join(lines) + "\n"
    out = base / "met" / fname
    write_text(out, content)
    return out


def gen_taf(base: Path, fname: str, dd: str, hh: str, mm: str, station: str) -> Path:
    # Keep start/end day/hour simple for sample; parser expects '=' line
    content = f"TAF {station} {dd}{hh}{mm}Z {dd}{hh}/{dd}{hh} 14005KT CAVOK\n=\n"
    out = base / "taf" / fname
    write_text(out, content)
    return out


def gen_rafor(base: Path, fname: str, dd: str, hh: str, mm: str, region: str) -> Path:
    content = (
        f"ZCZC\nARFOR {dd}{hh}{mm}\n{region} REGION NORTH\nWINDS 10KT VIS 8KM\n=\n"
    )
    out = base / "raf" / fname
    write_text(out, content)
    return out


def gen_warning(base: Path, fname: str, dd: str, hh: str, mm: str, stations: List[str], warn_minutes: int) -> Path:
    now = datetime.now(timezone.utc)
    from_code = now.strftime("%d%H%M")
    to_code = (now + timedelta(minutes=warn_minutes)).strftime("%d%H%M")
    over = ", ".join(stations[:-1]) + (" AND " + stations[-1] if len(stations) > 1 else stations[0])
    content = (
        f"ZCZC\nWARNING {dd}{hh}{mm}\nOVER {over}\nVALID {from_code}/{to_code}\nTHUNDERSTORM EXPECTED\n=\n"
    )
    out = base / "warn" / fname
    write_text(out, content)
    return out


def gen_sigmet(base: Path, fname: str, dd: str, hh: str, mm: str) -> Path:
    content = f"ZCZC\nSIGMET {dd}{hh}{mm}\nSEV TURB FCST\n=\n"
    out = base / "sig" / fname
    write_text(out, content)
    return out


def gen_airmet(base: Path, fname: str, dd: str, hh: str, mm: str) -> Path:
    content = f"ZCZC\nAIRMET {dd}{hh}{mm}\nMOD ICE OBS\n=\n"
    out = base / "air" / fname
    write_text(out, content)
    return out


def gen_pendag(base: Path, fname: str, dd: str, hh: str, mm: str, station: str) -> Path:
    content = f"ZCZC\nPENDAG {station} {dd}{hh}{mm}Z TEMP/25 CLOUDS SCT020\n=\n"
    out = base / "pendag" / fname
    write_text(out, content)
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate example report files in havabin/*")
    parser.add_argument(
        "--base",
        type=str,
        default=None,
        help="Base directory for havabin (defaults to <repo_root>/havabin)",
    )
    parser.add_argument(
        "--stations",
        type=str,
        default="40706,40707",
        help="Comma-separated station IDs for samples (used by METAR/TAF/PENDAG/WARNING)",
    )
    parser.add_argument(
        "--region",
        type=str,
        default="R1",
        help="Region code for RAFOR",
    )
    parser.add_argument(
        "--warn-minutes",
        type=int,
        default=30,
        help="WARNING VALID window minutes",
    )

    args = parser.parse_args()

    # Compute default base dir: <repo_root>/havabin (this file is src/scripts/...)
    script_path = Path(__file__).resolve()
    repo_root = script_path.parents[2]
    base_dir = Path(args.base) if args.base else (repo_root / "havabin")

    ensure_dirs(base_dir)

    now = datetime.now(timezone.utc)
    yy = now.strftime("%y")
    mm = now.strftime("%m")
    dd = now.strftime("%d")
    HH = now.strftime("%H")
    MM = now.strftime("%M")
    fname = f"{yy}{mm}{dd}{HH}"

    stations = [s.strip() for s in args.stations.split(",") if s.strip()]
    first_station = stations[0] if stations else "40706"

    created = []
    created.append(gen_metar(base_dir, fname, dd, HH, MM, stations))
    created.append(gen_taf(base_dir, fname, dd, HH, MM, first_station))
    created.append(gen_rafor(base_dir, fname, dd, HH, MM, args.region))
    created.append(gen_warning(base_dir, fname, dd, HH, MM, stations, args.warn_minutes))
    created.append(gen_sigmet(base_dir, fname, dd, HH, MM))
    created.append(gen_airmet(base_dir, fname, dd, HH, MM))
    created.append(gen_pendag(base_dir, fname, dd, HH, MM, first_station))

    print("Created example files:")
    for p in created:
        print(str(p))


if __name__ == "__main__":
    main()


