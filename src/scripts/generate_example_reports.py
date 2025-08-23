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
    lines = [
        f"ZCZC 617",
        f"SAIR32 OIII {dd}{hh}{mm}",
    ]
    
    # Different weather conditions for variety
    weather_conditions = [
        # Clear conditions
        {"visibility": "9999", "weather": "", "clouds": "SCT100", "temp": "11", "dew": "-04", "pressure": "1013"},
        # Rain conditions
        {"visibility": "5000", "weather": "RA", "clouds": "BKN020 OVC040", "temp": "15", "dew": "12", "pressure": "1012"},
        # Snow conditions
        {"visibility": "3000", "weather": "SN", "clouds": "OVC015", "temp": "-02", "dew": "-05", "pressure": "1018"},
        # Fog conditions
        {"visibility": "0800", "weather": "FG", "clouds": "OVC002", "temp": "08", "dew": "08", "pressure": "1015"},
        # Thunderstorm conditions
        {"visibility": "4000", "weather": "TSRA", "clouds": "BKN025CB OVC040", "temp": "22", "dew": "18", "pressure": "1008"},
        # Haze conditions
        {"visibility": "6000", "weather": "HZ", "clouds": "FEW030 SCT100", "temp": "25", "dew": "10", "pressure": "1010"},
        # Dust conditions
        {"visibility": "2000", "weather": "DU", "clouds": "OVC010", "temp": "30", "dew": "05", "pressure": "1014"},
    ]
    
    for i, st in enumerate(stations):
        # Cycle through different weather conditions
        condition = weather_conditions[i % len(weather_conditions)]
        
        # Build METAR line with weather phenomena
        metar_line = f"METAR {st} {dd}{hh}{mm}Z"
        
        # Wind (varying directions and speeds)
        wind_dirs = [290, 240, 320, 180, 90, 270, 150]
        wind_speeds = [14, 4, 19, 8, 12, 25, 6]
        wind_dir = wind_dirs[i % len(wind_dirs)]
        wind_speed = wind_speeds[i % len(wind_speeds)]
        metar_line += f" {wind_dir:03d}{wind_speed:02d}KT"
        
        # Visibility
        metar_line += f" {condition['visibility']}"
        
        # Weather phenomena
        if condition['weather']:
            metar_line += f" {condition['weather']}"
        
        # Clouds
        metar_line += f" {condition['clouds']}"
        
        # Temperature and dewpoint
        metar_line += f" {condition['temp']}/{condition['dew']}"
        
        # Pressure
        metar_line += f" Q{condition['pressure']}"
        
        # Special conditions
        if "TS" in condition['weather']:
            metar_line += " TEMPO 3000 TSRA"
        elif condition['weather'] == "SN":
            metar_line += " TEMPO 1500 SN"
        elif condition['weather'] == "FG":
            metar_line += " BECMG 9999 NSW"
        
        metar_line += "="
        lines.append(metar_line)
    
    lines.extend(["NNNN", ""])
    content = "\n".join(lines)
    out = base / "met" / fname
    write_text(out, content)
    return out


def gen_taf(base: Path, fname: str, dd: str, hh: str, mm: str, station: str) -> Path:
    lines = [
        f"ZCZC 829",
        f"FTIR41 OIII {dd}{hh}{mm}",
        f"TAF {station} {dd}{hh}{mm}Z {dd}{hh}/{dd}{hh} 15014KT 5000 RA BR FEW030CB SCT040 OVC070",
        f"    TEMPO {dd}{hh}/{dd}{hh} 16020G32KT 3000 TSRA BR SCT025 SCT030CB OVC060=",
        f"NNNN",
        f"",
    ]
    content = "\n".join(lines)
    out = base / "taf" / fname
    write_text(out, content)
    return out


def gen_rafor(base: Path, fname: str, dd: str, hh: str, mm: str, region: str) -> Path:
    lines = [
        f"ZCZC 124",
        f"FAIR31 OIII 040600",
        f"ARFOR {dd}{hh}{mm} WIND IN MPS",
        f"NW 7000 FEW065 SCT120",
        f"TEMPO LOC OVER NORTH OF AREA FEW060CB SCT065 BKN120",
        f"TEMPO LOC OVER EAST AND NORTH EAST OF AREA 3000 RA/DZ BR FEW060CB SCT065 OVC110",
        f"405014 06003 410005 22004 420060 26017 430087 26037 440098 26056=",
        f"W 8000 FEW065",
        f"405022 28004 410010 19012 420057 26018 430082 26036 440098 26036=",
        f"SW 7000 NSC",
        f"TEMPO LOC 1824 4000 HZ/BR",
        f"405026 32005 410011 32007 420054 28013 430081 26022 440099 25025=",
        f"TEHRAN AREA 7000 NSC",
        f"405022 12004 410011 20011 420060 26015 430081 27042 440097 26038=",
        f"CENTRAL AREA 7000 NSC",
        f"405023 17003 410012 19005 420057 27015 430081 26031 440098 26030=",
        f"PERSIAN GULF 6000 FEW060",
        f"TEMPO LOC 4000 BR/HZ TEMPO LOC 1824 2000 BR",
        f"402029 19001 403028 32004 405025 35006 406522 35006 410012 34007=",
        f"NNNN",
        f"",
    ]
    content = "\n".join(lines)
    out = base / "raf" / fname
    write_text(out, content)
    return out


def gen_warning(base: Path, fname: str, dd: str, hh: str, mm: str, stations: List[str], warn_minutes: int) -> Path:
    now = datetime.now(timezone.utc)
    from_code = now.strftime("%d%H%M")
    to_code = (now + timedelta(minutes=warn_minutes)).strftime("%d%H%M")
    
    # Use proper ICAO format like real warning files with multiple stations
    station_list = ",".join(stations) if len(stations) > 1 else stations[0] if stations else "OIII"
    first_station = stations[0] if stations else "OIII"
    
    lines = [
        f"ZCZC 156",
        f"WOIR31 {first_station} {dd}{hh}05",
        f"OIIX WARNING 12 VALID {from_code}/{to_code} {first_station}-",
        f"OIIX TEHRAN FIR",
        f"TS OBS/FCST OVER {station_list}=",
        f"NNNN",
        f"",
    ]
    content = "\n".join(lines)
    out = base / "warn" / fname
    write_text(out, content)
    return out


def gen_sigmet(base: Path, fname: str, dd: str, hh: str, mm: str) -> Path:
    now = datetime.now(timezone.utc)
    from_code = now.strftime("%d%H%M")
    to_code = (now + timedelta(minutes=120)).strftime("%d%H%M")
    lines = [
        f"ZCZC 723",
        f"WSIR31 OIII {dd}{hh}{mm}",
        f"OIIX SIGMET 02 VALID {from_code}/{to_code} OIII-",
        f"OIIX TEHRAN FIR",
        f"EMBD TS OBS/FCST SE OF  LINE N2819 E05509 - N2959 E06017 TOP ABV FL300 MOV E NC=",
        f"NNNN",
        f"",
    ]
    content = "\n".join(lines)
    out = base / "sig" / fname
    write_text(out, content)
    return out


def gen_airmet(base: Path, fname: str, dd: str, hh: str, mm: str) -> Path:
    now = datetime.now(timezone.utc)
    from_code = now.strftime("%d%H%M")
    to_code = (now + timedelta(minutes=120)).strftime("%d%H%M")
    lines = [
        f"ZCZC 483",
        f"WAIR31 OIII {dd}{hh}{mm}",
        f"OIIX AIRMET 7 VALID {from_code}/{to_code} OIII-",
        f"OIIX TEHRAN FIR",
        f"ISOL CB/TS OBS/FCST LOC OVER EAST OF SSE AND WEST OF SE AREA TOP ABV FL150 STNR NC",
        f"SFC VIS 5000M TO 3000M DUE TO HZ/SA OBS/FCST LOC OVER SSE AND SE AREA",
        f"SFC WSPD MAX 26KT AND SFC VIS 5000M TO 3000M DUE TO SA OBS/FCST LOC OVER EAST OF E AREA=",
        f"NNNN",
        f"",
    ]
    content = "\n".join(lines)
    out = base / "air" / fname
    write_text(out, content)
    return out


def gen_pendag(base: Path, fname: str, dd: str, hh: str, mm: str, station: str) -> Path:
    lines = [
        f"ZCZC",
        f"PENDAG {station} {dd}{hh}{mm}Z TEMP/25 CLOUDS SCT020",
        f"=",
        f"",
    ]
    content = "\n".join(lines)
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
        default="OIII,OISL",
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
    first_station = stations[0] if stations else "OIII"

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


