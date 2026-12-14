"""Headless browser verification for D:/UIT/greenyb-cv/dist/index.html."""

from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML_FILE = ROOT / "dist" / "index.html"
SHOT_DIR = Path(
    r"C:\Users\Asus\.gemini\antigravity-cli\brain\93ca5fbd-22c9-4623-8d43-9d84817d493d\scratch\shots"
)


def main() -> None:
    SHOT_DIR.mkdir(parents=True, exist_ok=True)
    errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
        page.on(
            "console",
            lambda msg: errors.append(f"CONSOLE_{msg.type}: {msg.text}")
            if msg.type == "error"
            else None,
        )

        page.goto(HTML_FILE.as_uri(), wait_until="load")
        page.wait_for_timeout(300)

        # 1. Verify Hub & project filters + detail modal
        assert "Trần Minh Nhật" in page.content()
        page.click('button[data-filter="rtl"]')
        assert page.locator("#view-hub article.card").count() == 4
        page.click('button[data-filter="all"]')
        assert page.locator("#view-hub article.card").count() == 9
        page.screenshot(path=str(SHOT_DIR / "01_hub_desktop.png"), full_page=False)

        page.click('button[data-detail="pm25-fpga"]')
        assert page.locator("#detail-modal.open").count() == 1
        page.click("#close-detail")

        # 2. Verify PM2.5 FPGA Lab
        page.click('a.nav-tab[data-tab="pm25"]')
        page.wait_for_timeout(150)
        page.screenshot(path=str(SHOT_DIR / "02_pm25_chart.png"), full_page=False)
        page.click('button[data-pm-mode="dual_ema"]')
        page.click('tr[data-reg="0x0C"]')
        assert "CAMS_PM25_X16" in page.locator("#view-pm25 .terminal").inner_text()
        page.screenshot(path=str(SHOT_DIR / "02_pm25.png"), full_page=False)

        # 3. Verify SmartT Telemetry
        page.click('a.nav-tab[data-tab="smartt"]')
        page.wait_for_timeout(150)
        page.click('button[data-sm-sc="drop"]')
        assert "ALERT" in page.locator("#view-smartt .terminal").inner_text()
        page.screenshot(path=str(SHOT_DIR / "03_smartt.png"), full_page=False)

        # 4. Verify Vibration Monitor
        page.click('a.nav-tab[data-tab="vibration"]')
        page.wait_for_timeout(250)
        page.click('button[data-vib-view="fft"]')
        page.click('button[data-vib-mode="loose"]')
        page.wait_for_timeout(150)
        page.screenshot(path=str(SHOT_DIR / "04_vibration.png"), full_page=False)

        # 5. Verify Wild Rift 7.3f Lab
        page.click('a.nav-tab[data-tab="wildrift"]')
        page.wait_for_timeout(150)
        page.select_option("#wr-champ", "twitch")
        page.select_option("#wr-target", "tank")
        assert "Twitch" in page.locator("#view-wildrift").inner_text()
        page.screenshot(path=str(SHOT_DIR / "05_wildrift.png"), full_page=False)

        # 6. Verify Silicon Sandbox (RV32I + MOESI)
        page.click('a.nav-tab[data-tab="silicon"]')
        page.wait_for_timeout(150)
        page.click("#rv-next")
        page.click('button[data-m-read="0"]')
        page.click('button[data-m-read="1"]')
        page.click('button[data-m-write="2"]')
        assert "WRITE" in page.locator("#view-silicon").inner_text()
        page.screenshot(path=str(SHOT_DIR / "06_silicon.png"), full_page=False)

        # 7. Verify Command Palette, Language, Light Theme & Mobile viewport
        page.keyboard.press("Control+k")
        assert page.locator("#cmd-modal.open").count() == 1
        page.keyboard.press("Escape")
        page.click("#btn-lang")
        page.click("#btn-theme")
        page.click('a.nav-tab[data-tab="hub"]')
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(200)
        page.screenshot(path=str(SHOT_DIR / "07_mobile_light_en.png"), full_page=False)

        browser.close()

    if errors:
        raise AssertionError("Browser errors detected:\n" + "\n".join(errors))
    print("ALL PLAYWRIGHT VERIFICATIONS PASSED WITH 0 ERRORS!")


if __name__ == "__main__":
    main()
