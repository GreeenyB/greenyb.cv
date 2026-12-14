"""Deploy dist/ola-template.html to Ola.cv (greenyb.cv) using OLA_CV_API_TOKEN env var."""

import json
import os
from pathlib import Path
import time
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE_PATH = ROOT / "dist" / "ola-template.html"
BASE_URL = "https://ola.cv/api/v1"


def api_request(method: str, path: str, token: str, payload: dict | None = None) -> dict:
    url = f"{BASE_URL}{path}"
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(
        url,
        data=data,
        method=method,
        headers={
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Authorization": f"Bearer {token}",
            "User-Agent": "greenyb-cv-deployer/1.0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code} on {method} {path}: {body}") from exc


def build_resume_payload() -> dict:
    return {
        "about": {
            "summary": (
                "Computer Engineering undergraduate at UIT — VNU-HCM (GPA 8.0/10, TOEIC 970/990 L&R). "
                "Focus on Verilog RTL, Digital IC/VLSI design, FPGA IP cores, STM32/ESP32 embedded firmware, "
                "and interactive engineering web dashboards."
            )
        },
        "basics": {
            "name": "Trần Minh Nhật",
            "label": "Computer Engineering — UIT VNU-HCM",
            "email": "23521100@gm.uit.edu.vn",
            "url": "https://greenyb.cv",
            "location": {
                "city": "Ho Chi Minh City",
                "region": "Thu Duc",
                "country_code": "VN",
            },
            "profiles": [
                {
                    "network": "GitHub",
                    "username": "GreeenyB",
                    "url": "https://github.com/GreeenyB",
                },
                {
                    "network": "LinkedIn",
                    "username": "trần-minh-nhật-a7a376392",
                    "url": "https://www.linkedin.com/in/tr%E1%BA%A7n-minh-nh%E1%BA%ADt-a7a376392/",
                },
            ],
        },
        "education": [
            {
                "institution": "University of Information Technology — VNU-HCM",
                "area": "Computer Engineering",
                "study_type": "B.Eng.",
                "start_date": "2023-09",
                "end_date": "2027-06",
                "score": "8.0/10",
            }
        ],
        "projects": [
            {
                "name": "PM2.5 Adaptive-Bias FPGA IP Core",
                "description": "Bus-independent RTL core with APB3 & UART on Tang Nano 9K (MAE 15.89 -> 4.73 ug/m3, 140/140 UART checks).",
                "start_date": "2026-06",
            },
            {
                "name": "RISC-V RV32I Pipelined Processor",
                "description": "Co-developed 5-stage RV32I processor with forwarding, load-use stalling, and Quartus/ModelSim verification.",
                "start_date": "2026-02",
                "end_date": "2026-06",
            },
            {
                "name": "MOESI Directory-Based Cache Coherence Controller",
                "description": "Scalable N-core Verilog-2001 directory coherence controller verified with Python golden model (319 checks, 0 errors).",
                "start_date": "2026-08",
            },
            {
                "name": "SmartT Fuel Monitoring & Fleet Telemetry",
                "description": "Bách Khoa Innovation 2026 Round 2 prototype (Team BKUIT) combining ESP32/ADS1115, SQLite API, and React dashboard.",
                "url": "https://github.com/GreeenyB/SmartT",
                "start_date": "2026-07",
            },
            {
                "name": "Edge Vibration & FFT Monitor",
                "description": "ESP32 + MPU6050 vibration monitoring with MQTT, FastAPI/SQLite dashboard, and 20-30/45-55 Hz FFT bands.",
                "start_date": "2026-10",
            },
            {
                "name": "CMOS/VLSI Cell Design Flow",
                "description": "Schematic, layout, DRC/LVS, StarRC extraction, and HSPICE post-layout simulation (Digital IC Design 8.8/10).",
                "start_date": "2026-03",
                "end_date": "2026-06",
            },
        ],
        "skills": [
            {"name": "RTL & Digital Design", "keywords": ["Verilog", "SystemVerilog", "Quartus", "ModelSim", "APB3", "Tang Nano 9K"]},
            {"name": "VLSI & IC Tools", "keywords": ["Synopsys Custom Compiler", "HSPICE", "StarRC", "DRC/LVS"]},
            {"name": "Embedded Systems", "keywords": ["STM32F4", "ESP32", "FreeRTOS", "C/C++", "UART/I2C/SPI"]},
            {"name": "Software & Web", "keywords": ["Python", "TypeScript", "React", "FastAPI", "Git", "Linux"]},
        ],
        "languages": [
            {"language": "Vietnamese", "fluency": "Native"},
            {"language": "English", "fluency": "TOEIC 970/990 (L&R)"},
        ],
    }


def wait_until_ready(token: str, site_id: str, timeout_s: int = 120) -> dict:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        resp = api_request("GET", f"/sites/{site_id}", token)
        data = resp.get("data", resp)
        status = data.get("status")
        print(f"Site {site_id} status={status} domain={data.get('domain')} url={data.get('url')}")
        if status not in ("pending", "processing"):
            return data
        time.sleep(3)
    raise TimeoutError(f"Timed out waiting for site {site_id}")


def main() -> None:
    token = os.environ.get("OLA_CV_API_TOKEN", "").strip()
    if not token:
        raise RuntimeError("Missing OLA_CV_API_TOKEN environment variable.")

    html = TEMPLATE_PATH.read_text(encoding="utf-8")
    sites_resp = api_request("GET", "/sites", token)
    sites = sites_resp.get("data", [])

    site = None
    for s in sites:
        if s.get("domain") == "greenyb.cv" or s.get("name") == "Trần Minh Nhật":
            site = s
            break
    if not site and sites:
        site = sites[0]

    if not site:
        print("Creating new site on Ola.cv...")
        payload = {
            "name": "Trần Minh Nhật",
            "domain": {"name": "greenyb.cv"},
            "page_title": "Trần Minh Nhật | greenyb.cv — Silicon, Embedded & Web Labs",
            "allow_search_indexing": True,
            "resume": build_resume_payload(),
        }
        try:
            created = api_request("POST", "/sites", token, payload)
        except RuntimeError as err:
            print(f"Create with domain object returned: {err}")
            print("Retrying create without domain registration object...")
            del payload["domain"]
            created = api_request("POST", "/sites", token, payload)
        site = created["data"]

    site_id = site["id"]
    site = wait_until_ready(token, site_id)

    print(f"Applying custom HTML template ({len(html):,} chars) to site {site_id}...")
    api_request("POST", f"/sites/{site_id}/template", token, {"html": html})
    site = wait_until_ready(token, site_id)

    if site.get("status") != "published":
        print("Publishing site...")
        pub = api_request("POST", f"/sites/{site_id}/publish", token, {})
        site = pub.get("data", site)

    print("FINAL_SITE_STATUS:", json.dumps({
        "id": site.get("id"),
        "status": site.get("status"),
        "domain": site.get("domain"),
        "url": site.get("url"),
        "template": site.get("template"),
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
