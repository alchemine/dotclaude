"""logics.json 을 읽어 같은 폴더에 logics.png 를 그린다.

사용법: python3 ~/.claude/scripts/logics/visualization.py [logics.json 이 있는 폴더]

폴더를 주지 않으면 지금 폴더의 docs/logics 를 쓴다.
정의의 모양은 ~/.claude/docs/logics/README.md 의 "logics.json" 을 따른다.
칸의 자리와 선의 길은 page.html 이 정하고, 이 파일은 정의를 검사한 뒤 화면 없는 Chrome 으로 그 페이지를 찍는다.
"""

import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

PAGE = Path(__file__).with_name("page.html")
CHROMES = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "google-chrome",
    "chromium",
    "chromium-browser",
]
SCALE = 2  # 그림의 한 점을 가로세로 몇 픽셀로 찍는지
METHODS = {"ai", "db"}


def problems(logics: dict) -> list[str]:
    """정의에서 찾은 문제. 없으면 빈 목록이다."""
    found = []
    io = logics.get("io", {})
    steps: set[str] = set()
    ops: set[str] = set()
    if not logics.get("lanes"):
        found.append("lanes 가 비어 있다")
    for lane in logics.get("lanes", []):
        if not lane.get("title") or not lane.get("steps"):
            found.append(f"묶음 {lane.get('id')!r}: title 과 steps 가 있어야 한다")
        for step in lane.get("steps", []):
            sid = step.get("id", "")
            if not sid or "." in sid or sid in io or sid in steps:
                found.append(
                    f"단계 {sid!r}: id 는 점 없이 적고, 다른 단계나 io 와 겹치지 않아야 한다"
                )
            steps.add(sid)
            if not step.get("title") or not step.get("ops"):
                found.append(f"단계 {sid!r}: title 과 ops 가 있어야 한다")
            for op in step.get("ops", []):
                oid = f"{sid}.{op.get('id', '')}"
                if not op.get("id") or oid in ops:
                    found.append(f"처리 {oid!r}: id 는 단계 안에서 겹치지 않아야 한다")
                ops.add(oid)
                if not op.get("title"):
                    found.append(f"처리 {oid!r}: title 이 있어야 한다")
                if set(op.get("methods", [])) - METHODS:
                    found.append(
                        f"처리 {oid!r}: methods 에는 ai 와 db 만 적는다. 규칙은 적지 않는다"
                    )
    ends = ops | set(io)
    touched: set[str] = set()
    for flow in logics.get("flows", []):
        if len(flow) != 3:
            found.append(f"흐름 {flow}: 보내는 처리, 받는 처리, 값 이름을 적는다")
            continue
        sender, receiver, _ = flow
        for end in (sender, receiver):
            if end not in ends:
                found.append(f"흐름 {flow}: {end!r} 는 정의에 없는 처리다")
        if sender == receiver:
            found.append(f"흐름 {flow}: 보내는 처리와 받는 처리가 같다")
        touched.update((sender, receiver))
    for name in sorted(set(io) - touched):
        found.append(f"io {name!r}: 닿는 흐름이 없다")
    found.extend(value_problems(logics))
    return found


def value_problems(logics: dict) -> list[str]:
    """values 에서 찾은 문제. values 가 없으면 빈 목록이다."""
    values = logics.get("values")
    if values is None:
        return []
    if not isinstance(values, dict):
        return ["values 는 값 이름을 열쇠로 하는 객체다"]
    found = []
    names = {flow[2] for flow in logics.get("flows", []) if len(flow) == 3}
    for name in sorted(names - set(values)):
        found.append(f"값 {name!r}: values 에 설명과 형식이 없다")
    for name, entry in values.items():
        if name not in names:
            found.append(f"값 {name!r}: flows 에 없는 값 이름이다")
        elif not isinstance(entry, dict) or not all(
            isinstance(entry.get(key), str) and entry[key]
            for key in ("description", "type")
        ):
            found.append(f"값 {name!r}: description 과 type 을 글자로 적는다")
        elif not isinstance(entry.get("example", ""), str):
            found.append(f"값 {name!r}: example 은 글자로 적는다")
    return found


def chrome(*args: str) -> str:
    """화면 없는 Chrome 을 실행하고 표준 출력을 돌려준다."""
    path = next((p for p in map(shutil.which, CHROMES) if p), None)
    if path is None:
        sys.exit("Chrome 을 찾지 못했다. 찾아본 곳: " + ", ".join(CHROMES))
    done = subprocess.run(
        [path, "--headless=new", "--disable-gpu", "--hide-scrollbars", *args],
        capture_output=True,
        text=True,
        timeout=120,
        check=True,
    )
    return done.stdout


def main() -> None:
    folder = Path(sys.argv[1] if len(sys.argv) > 1 else "docs/logics").resolve()
    logics = json.loads((folder / "logics.json").read_text(encoding="utf-8"))
    found = problems(logics)
    if found:
        sys.exit("\n".join(found))

    out = folder / "logics.png"
    # 이름에 든 "</" 가 페이지의 script 를 닫지 않게 한다.
    definition = json.dumps(logics, ensure_ascii=False).replace("</", "<\\/")
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "page.html"
        page.write_text(
            PAGE.read_text(encoding="utf-8").replace("__LOGICS__", definition),
            encoding="utf-8",
        )
        # 먼저 페이지를 그려 그림의 크기를 읽고, 그 크기의 창으로 다시 열어 찍는다.
        report = dict(
            re.findall(r'data-(\w+)="([^"]*)"', chrome("--dump-dom", page.as_uri()))
        )
        if "size" not in report:
            sys.exit(
                f"그림을 그리지 못했다: {report.get('error', '원인을 알 수 없다')}"
            )
        width, height = report["size"].split("x")
        chrome(
            f"--force-device-scale-factor={SCALE}",
            f"--window-size={width},{height}",
            f"--screenshot={out}",
            page.as_uri(),
        )
    print(
        f"{out}: {width}x{height} 를 {SCALE}배로 찍음, 칸 {report['boxes']}개, "
        f"선 {report['lines']}개, 선이 만나는 곳 {report['crossings']}곳 중 "
        f"호 {report['hops']}개"
    )


main()
